# Picture models for people

You can replace the drawn people with pictures. Each look is a set of PNG pictures (WebP, SVG and JPG also work). Six are needed. The neck, the hand and the foot are optional.

| Part | Needed | What the picture shows |
| --- | --- | --- |
| `head` | yes | The head, facing right |
| `torso` | yes | Collar at the top, hem at the bottom |
| `upper-arm` | yes | Shoulder at the top, elbow at the bottom |
| `lower-arm` | yes | Elbow at the top, hand at the bottom. In a set with a `hand` picture, it ends at the wrist and has no hand |
| `upper-leg` | yes | Hip at the top, knee at the bottom |
| `lower-leg` | yes | Knee at the top, sole of the foot at the bottom, toes to the right. In a set with a `foot` picture, it ends at the ankle and has no boot |
| `neck` | no | Head end at the top, body end at the bottom |
| `hand` | no | Wrist at the top, cut off flat, relaxed fingers pointing down, thumb to the right |
| `foot` | no | Side view, toes to the right, flat sole at the bottom, flat boot cuff at the top left |

## The built-in looks

The game now has 64 looks inside it, made from the pictures Grok drew, and needs no loading: 26 human, 8 elf, 8 dwarf, 8 orc, 4 alien, 4 android and 6 zombie. Human looks 1 to 10 are the first ten, and the 16 later human variations are looks 11 to 26.

The pictures show close up on healthy, awake grown-ups. Children, elders, people in armour, and people who are hurt, asleep or missing a part are drawn by the game in the same colours.

- **To change one picture**, load a file with the same name, such as `elf-4-head.png`. The other parts of that look stay as they are.
- **To change a whole look**, load all six needed parts with that number.
- **To add a look**, load a full set with a number that isn't used yet, such as `elf-9-...`.
- Copies of the built-in pictures that you loaded earlier are cleared from the browser, because the game already has them.

## File names

Use `people-part.png` for the first look, and `people-number-part.png` for more looks:

- `human-head.png`, `human-neck.png`, `human-upper-arm.png`
- `human-2-head.png` through `human-10-head.png`

The people are `human`, `dwarf`, `elf`, `orc`, `zombie`, `android` and `alien`. Each person keeps one look for life. A new look is used once its six needed parts are loaded.

## Loading

In Creative, open Beings and press **Load models**, or drop the files onto the game. The browser remembers them. A file with the same name replaces the older one. **Remove models** goes back to the built-in looks.

The pictures in Grok's folders are already in the game, so you don't need to load them.

## Draw order

1. far arm
2. legs, each with its foot over the end of the lower leg
3. neck, if there is one
4. torso
5. head
6. anything held, then the near arm, with its hand over the end of the lower arm

The neck is drawn behind the torso, so the collar covers its lower end and the head covers its upper end.

## How each picture is placed

- **Arms and legs** are stretched along the bone to 1.25 times its length, and keep their proportions. Leave a little rounded overlap at each end.
- **Head** is drawn 44 units tall, counting the empty space in the picture. Keep the same canvas size (448 x 384 now) and the same place for the face in every look.
- **Neck** is drawn upright from the head joint to the neck joint, and runs on under the collar. Do not draw it upside down.
- **Torso without a neck picture** is stretched to 1.25 times the distance from neck to hip.
- **Torso with a neck picture** is drawn at the same scale as the head, with the top of the picture at the collar. Draw both at the same zoom. A long dress then stays long. When someone sits, the hem is shortened to fit.
- **Foot** is drawn at the same scale as the head. The boot ends in a flat edge at the cuff, with nothing above it, because the foot is drawn over the leg and a tall stub would show on the trousers. The game finds the cuff (the highest part of the picture) and the sole (the lowest) by itself, so empty space around the foot does no harm. Nothing else may stick up higher than the cuff. The foot lies flat on the ground and tilts as it lifts.
- **Hand** is drawn at the same scale as the head, over the end of the lower arm, and turns with the forearm. The wrist is a flat edge at the top with nothing above it. Outline the sides of the wrist and the fingers, but leave no outline across the flat wrist edge, so the skin runs on from the arm. At the zoom of the current human pictures, the hand is about 100 to 120 wide and 110 to 130 tall.
- **Lower arm with a hand picture** ends at the wrist with a rounded overlap, in the same skin colour as the hand. It is about 225 tall at the current zoom.
- **Lower leg with a foot picture** ends at the ankle, a little inside the foot, with a rounded overlap. Draw it at the same zoom as the foot. At the zoom of the current human pictures, the foot is about 180 x 115 and the lower leg about 265 tall.
- Everything faces right. The game flips it.

If a set has a neck picture, its head and torso should have no neck painted on them.

## Sets with a hand or a foot

Load the `hand` and the handless `lower-arm` of a look together. Load the `foot` and the bootless `lower-leg` of a look together. A foot loaded over a lower leg that still has its boot shows two boots. Sets with no hand or foot are drawn as before.

## Losing body parts

The game takes the same pictures apart when a limb comes off, so no extra pictures are needed. The neck is not a part that can be hurt. A hand or a foot can be hurt or cut off on its own, and it goes with its arm or leg when that is lost. In a set with no `hand` or `foot` picture, the game cuts it off the bottom third of the lower arm or lower leg. When a head comes off, the lower part of the neck stays on the body.
