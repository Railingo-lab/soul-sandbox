# Soul Sandbox: play together on your home network.
# This small program does two things while its window is open:
#   1. it gives the game page to the other computers on your network
#   2. it passes messages between their game and yours
# It opens no connection to the internet and changes nothing on this PC. Close the window to stop it.
param([int]$Port = 8321, [string]$Game = '', [switch]$NoOpen)
$ErrorActionPreference = 'Stop'
if (-not $Game) { $Game = Join-Path $PSScriptRoot 'soul-sandbox.html' }
if (-not (Test-Path -LiteralPath $Game)) {
  Write-Host 'soul-sandbox.html is not in this folder. Put it next to this file and try again.' -ForegroundColor Yellow
  if (-not $NoOpen) { Read-Host 'Press Enter to close' | Out-Null }
  exit 1
}
$code = @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;

public class SoulRelay {
  const int MaxPlayers = 30;
  const int MaxMessage = 256 * 1024 * 1024;
  static readonly object gate = new object();
  static readonly Dictionary<int, Peer> peers = new Dictionary<int, Peer>();
  static Peer host;
  static byte[] page;
  static string pagePath;
  static DateTime pageTime;

  class Peer {
    public int Id; public bool IsHost; public Stream Net; public TcpClient Tcp; public bool Dead;
    public Queue<byte[]> Out = new Queue<byte[]>(); public long Waiting;
    /* each player has a queue of their own, so one slow computer never holds up the others */
    public void Send(byte[] body) {
      lock (Out) {
        if (Dead) return;
        if (Waiting > 192L * 1024 * 1024) { Close(); return; }
        Out.Enqueue(body); Waiting += body.Length; Monitor.Pulse(Out);
      }
    }
    public void Close() { lock (Out) { Dead = true; Monitor.PulseAll(Out); } try { Tcp.Close(); } catch { } }
    public void Writer() {
      try {
        while (true) {
          byte[] b;
          lock (Out) { while (Out.Count == 0 && !Dead) Monitor.Wait(Out); if (Dead) return; b = Out.Dequeue(); Waiting -= b.Length; }
          byte[] h; int n = b.Length;
          if (n < 126) h = new byte[] { 0x82, (byte)n };
          else if (n < 65536) h = new byte[] { 0x82, 126, (byte)(n >> 8), (byte)n };
          else h = new byte[] { 0x82, 127, 0, 0, 0, 0, (byte)(n >> 24), (byte)(n >> 16), (byte)(n >> 8), (byte)n };
          byte[] all = new byte[h.Length + n];
          Buffer.BlockCopy(h, 0, all, 0, h.Length); Buffer.BlockCopy(b, 0, all, h.Length, n);
          Net.Write(all, 0, all.Length);
        }
      } catch { Close(); }
    }
  }

  static void Say(string s) { Console.WriteLine(DateTime.Now.ToString("HH:mm") + "  " + s); }

  public static void Run(int port, string path) {
    pagePath = path;
    TcpListener l = new TcpListener(IPAddress.Any, port);
    l.Start(64);
    Thread t = new Thread(Ticks); t.IsBackground = true; t.Start();
    while (true) {
      if (!l.Pending()) { Thread.Sleep(15); continue; }
      TcpClient c = l.AcceptTcpClient();
      Thread w = new Thread(Serve); w.IsBackground = true; w.Start(c);
    }
  }

  /* a steady beat. A browser slows a page down when its window is hidden; these messages keep the world going */
  static void Ticks() {
    byte[] beat = new byte[] { 0, 2 };
    while (true) { Thread.Sleep(33); lock (gate) { foreach (Peer p in peers.Values) if (p.Waiting < 200000) p.Send(beat); } }
  }

  static void Serve(object o) {
    TcpClient c = (TcpClient)o; Peer me = null;
    try {
      c.NoDelay = true; c.SendTimeout = 30000; c.ReceiveTimeout = 20000;
      Stream s = new BufferedStream(c.GetStream(), 65536);
      NetworkStream raw = c.GetStream();
      StringBuilder sb = new StringBuilder();
      while (true) {
        int b = s.ReadByte(); if (b < 0) return; sb.Append((char)b);
        if (sb.Length > 16384) return;
        if (sb.Length > 3 && sb[sb.Length - 1] == '\n' && sb[sb.Length - 3] == '\n') break;
      }
      string[] lines = sb.ToString().Split(new string[] { "\r\n" }, StringSplitOptions.None);
      string[] first = lines[0].Split(' '); if (first.Length < 2) return;
      string url = first[1].Split('?')[0]; string key = null; string origin = ""; string hostName = "";
      for (int i = 1; i < lines.Length; i++) {
        int k = lines[i].IndexOf(':'); if (k < 0) continue;
        string n = lines[i].Substring(0, k).Trim().ToLowerInvariant(), v = lines[i].Substring(k + 1).Trim();
        if (n == "sec-websocket-key") key = v; else if (n == "origin") origin = v; else if (n == "host") hostName = v;
      }
      if (key == null) { Page(raw, first[0], url); return; }

      bool wantsHost = url == "/host", local = IPAddress.IsLoopback(((IPEndPoint)c.Client.RemoteEndPoint).Address);
      /* only the game itself may connect: the page this program gave out, or the file opened on this PC */
      bool same = origin == "http://" + hostName, file = local && (origin == "null" || origin.StartsWith("file:"));
      if (!same && !file || wantsHost && !local) { Text(raw, "403 Forbidden", "text/plain", "No."); return; }
      string accept;
      using (SHA1 sha = SHA1.Create()) accept = Convert.ToBase64String(sha.ComputeHash(Encoding.ASCII.GetBytes(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")));
      byte[] hs = Encoding.ASCII.GetBytes("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n");
      raw.Write(hs, 0, hs.Length);
      c.ReceiveTimeout = 0;
      me = new Peer(); me.Tcp = c; me.Net = raw; me.IsHost = wantsHost;
      string no = null;
      lock (gate) {
        if (wantsHost) { if (host != null && !host.Dead) no = "busy"; else { host = me; peers[0] = me; } }
        else if (host == null || host.Dead) no = "nohost";
        else { int id = 1; while (peers.ContainsKey(id)) id++; if (id > MaxPlayers - 1) no = "full"; else { me.Id = id; peers[id] = me; } }
      }
      Thread w = new Thread(me.Writer); w.IsBackground = true; w.Start();
      if (no != null) { me.Send(Note(3, no)); Thread.Sleep(400); return; }
      if (wantsHost) { me.Send(Note(4, string.Join(",", Addresses().ToArray()))); Say("Your world is open. Others can join now."); }
      else { me.Send(new byte[] { 0, 5, (byte)me.Id }); host.Send(new byte[] { (byte)me.Id, 1 }); Say("A player connected."); }
      Read(s, me);
    } catch (Exception) { }
    finally {
      if (me != null) {
        bool was = false;
        lock (gate) {
          if (me.IsHost && host == me) { was = true; host = null; foreach (Peer p in peers.Values) if (p != me) p.Send(Note(3, "closed")); peers.Remove(0); }
          else if (!me.IsHost && me.Id > 0 && peers.ContainsKey(me.Id) && peers[me.Id] == me) { was = true; peers.Remove(me.Id); if (host != null) host.Send(new byte[] { (byte)me.Id, 0 }); }
        }
        if (was) Say(me.IsHost ? "Your world is closed." : "A player left.");
        me.Close();
      }
      try { c.Close(); } catch { }
    }
  }

  static byte[] Note(byte kind, string s) { byte[] t = Encoding.UTF8.GetBytes(s), r = new byte[t.Length + 2]; r[1] = kind; Buffer.BlockCopy(t, 0, r, 2, t.Length); return r; }

  static void Need(Stream s, byte[] b, int n) { int g = 0; while (g < n) { int k = s.Read(b, g, n - g); if (k <= 0) throw new IOException(); g += k; } }

  /* messages: the first byte says who it is for (from the host) or who it is from (to the host). 255 is everybody */
  static void Read(Stream s, Peer me) {
    byte[] h = new byte[8]; MemoryStream whole = null;
    while (true) {
      Need(s, h, 2); bool fin = (h[0] & 128) != 0; int op = h[0] & 15; bool mask = (h[1] & 128) != 0; long n = h[1] & 127;
      if (n == 126) { Need(s, h, 2); n = (h[0] << 8) | h[1]; }
      else if (n == 127) { Need(s, h, 8); n = 0; for (int i = 0; i < 8; i++) n = (n << 8) | h[i]; }
      if (!mask || n < 0 || n > MaxMessage || whole != null && whole.Length + n > MaxMessage) return;
      byte[] m = new byte[4]; Need(s, m, 4); byte[] d = new byte[n]; Need(s, d, (int)n);
      for (int i = 0; i < d.Length; i++) d[i] ^= m[i & 3];
      if (op == 8) return; if (op == 9 || op == 10) continue;
      if (op != 0) whole = null;
      if (!fin || whole != null) { if (whole == null) whole = new MemoryStream(); whole.Write(d, 0, d.Length); if (!fin) continue; d = whole.ToArray(); whole = null; }
      if (d.Length < 2) continue;
      if (me.IsHost) {
        int to = d[0]; d[0] = 0;
        lock (gate) { if (to == 255) { foreach (Peer p in peers.Values) if (!p.IsHost) p.Send(d); } else { Peer p; if (to > 0 && peers.TryGetValue(to, out p)) { if (d[1] == 6) p.Close(); else p.Send(d); } } }
      } else { d[0] = (byte)me.Id; Peer t; lock (gate) t = host; if (t != null) t.Send(d); }
    }
  }

  static void Page(Stream s, string verb, string url) {
    if (verb != "GET" && verb != "HEAD") { Text(s, "405 Method Not Allowed", "text/plain", ""); return; }
    if (url == "/lan") { int n; bool h; lock (gate) { h = host != null && !host.Dead; n = peers.Count; } Text(s, "200 OK", "application/json", "{\"game\":\"soul-sandbox\",\"open\":" + (h ? "true" : "false") + ",\"players\":" + n + "}"); return; }
    if (url != "/" && url != "/index.html" && url != "/soul-sandbox.html") { Text(s, "404 Not Found", "text/plain", "Not here."); return; }
    byte[] b;
    lock (gate) { DateTime t = File.GetLastWriteTimeUtc(pagePath); if (page == null || t != pageTime) { page = File.ReadAllBytes(pagePath); pageTime = t; } b = page; }
    Bytes(s, "200 OK", "text/html; charset=utf-8", b);
  }
  static void Text(Stream s, string st, string type, string t) { Bytes(s, st, type, Encoding.UTF8.GetBytes(t)); }
  static void Bytes(Stream s, string st, string type, byte[] b) {
    byte[] h = Encoding.ASCII.GetBytes("HTTP/1.1 " + st + "\r\nContent-Type: " + type + "\r\nContent-Length: " + b.Length + "\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
    s.Write(h, 0, h.Length); s.Write(b, 0, b.Length); s.Flush(); Thread.Sleep(50);
  }

  /* the addresses this PC has on your own network, the likeliest one first */
  public static List<string> Addresses() {
    List<string> r = new List<string>();
    try { using (Socket u = new Socket(AddressFamily.InterNetwork, SocketType.Dgram, ProtocolType.Udp)) { u.Connect("192.168.255.255", 9); Add(r, ((IPEndPoint)u.LocalEndPoint).Address); } } catch { }
    try { foreach (System.Net.NetworkInformation.NetworkInterface n in System.Net.NetworkInformation.NetworkInterface.GetAllNetworkInterfaces()) {
      if (n.OperationalStatus != System.Net.NetworkInformation.OperationalStatus.Up) continue;
      System.Net.NetworkInformation.IPInterfaceProperties q = n.GetIPProperties(); bool way = false; try { way = q.GatewayAddresses.Count > 0; } catch { }
      if (way) foreach (System.Net.NetworkInformation.UnicastIPAddressInformation a in q.UnicastAddresses) Add(r, a.Address);
    } } catch { }
    return r;
  }
  static void Add(List<string> r, IPAddress a) {
    if (a.AddressFamily != AddressFamily.InterNetwork || IPAddress.IsLoopback(a)) return; byte[] b = a.GetAddressBytes();
    if (b[0] == 169) return; string s = a.ToString(); if (!r.Contains(s)) r.Add(s);
  }
}
'@
if (-not ('SoulRelay' -as [type])) { Add-Type -TypeDefinition $code -Language CSharp }
$where = @([SoulRelay]::Addresses())
Write-Host ''
Write-Host '  Soul Sandbox: play together' -ForegroundColor Green
Write-Host ''
Write-Host '  1. In the game, open the world you want to share, then press "Play together".'
Write-Host '  2. On each other computer, open a browser and type this address:'
Write-Host ''
if ($where.Count) { foreach ($a in $where) { Write-Host ("       http://{0}:{1}" -f $a, $Port) -ForegroundColor Cyan } }
else { Write-Host '       This PC does not seem to be on a network yet.' -ForegroundColor Yellow }
Write-Host ''
Write-Host '  If Windows asks about the firewall, choose Allow for private networks.'
Write-Host '  Keep this window open while you play. Close it to stop.'
Write-Host ''
if (-not $NoOpen) { Start-Process -FilePath $Game }
try { [SoulRelay]::Run($Port, (Resolve-Path -LiteralPath $Game).ProviderPath) }
catch {
  $e = $_.Exception; while ($e.InnerException) { $e = $e.InnerException }
  if ($e -is [System.Net.Sockets.SocketException]) { Write-Host "  Port $Port is already in use. Is this program already open in another window?" -ForegroundColor Yellow }
  else { Write-Host ('  It stopped: ' + $e.Message) -ForegroundColor Yellow }
  if (-not $NoOpen) { Read-Host '  Press Enter to close' | Out-Null }
}
