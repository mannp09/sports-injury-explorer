# Sports Injury Explorer

**What tears, how it happens, and how it gets fixed.** Seventeen injuries on one scanned leg in 3D, from the hip to the toes. Every medical line has a source.

### [Open The Sports Injury Explorer](https://mannp09.github.io/sports-injury-explorer/)

![A knee in 3D with the ACL torn into strands, beside the choices for the injury](preview.png)

For learning, not medical advice. No clinician has reviewed it. If you are hurt, see a doctor.

## What You Can Do

- **Watch it happen.** The leg moves the way it moves on the court: the knee caves in, the foot rolls under, the calf fires on a stretched tendon.
- **Change the grade.** Mild, partly torn, torn, or healthy. The strands, the looseness and the swelling change with it.
- **Run the test.** Lachman, posterior drawer, Thompson, squeeze and more. Switch to healthy and see how different the same pull looks.
- **Step through the repair.** Drill the tunnel, pass the graft, tie the stitches. Drag the slider to go back.
- **See when surgery is used, and when it is not.** Most of these are treated without it first, and the page says which.
- **Peel the leg.** Skin, muscle, ligament, bone. Tap any part for its name and its job.
- **Share it.** The address holds the injury, the view and your choices.

| Knee | Ankle And Foot | Muscle And Shin |
|---|---|---|
| ACL Tear | Ankle Sprain | Hamstring Strain |
| PCL Tear | High Ankle Sprain | Quad Strain |
| MCL Sprain | Achilles Rupture | Calf Strain |
| LCL Sprain | Achilles Tendinitis | Shin Splints |
| Meniscus Tear | Jones Fracture | |
| Kneecap Dislocation | | |
| Jumper’s Knee | | |
| Patellar Tendon Tear | | |

## How It Works

**The leg.** Two public scans. The knee, with its cartilage, menisci, four main ligaments and patellar tendon, is the [SPL Knee Atlas](https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html). The rest is [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html). They are two people, so the knee was sized to the thigh bone and joined to it. [DATA-LICENSES.md](DATA-LICENSES.md) lists every change.

**The bones.** Seven rigid pieces: hip, thigh, shin, outer shin, kneecap, ankle bone, foot. The knee turns about a line through the two round ends of the thigh bone, and the ankle about a line through its own dome.

**The ligaments.** Each is a bundle of strands pulled between the bones it joins. Bend the knee and the strands stretch or go slack on their own. A partial tear breaks that share of them.

**The motion.** Where a study gives an angle, the leg uses it. In the ACL clip the knee lands at 23° of bend and gains 24° more while it caves in by 12°, the averages [Koga and others](https://doi.org/10.1177/0363546510373570) measured from video of 10 injuries in women’s handball and basketball.

**The sources.** Every sentence in `src/content/` carries the id of the page or paper it came from, and a test fails if one does not. The page marks which papers were read in full and which only as a summary.

### What Is Not Exact

- The ankle ligaments and the MPFL are in neither scan, and the scanned MCL stops halfway down. Those are drawn between published attachment points, and the page says so when you tap one.
- Angles no study gave, the look of a tear, and the amounts of swelling and looseness are for teaching.
- The joints are simplified. The foot rolls about one fixed line, and the knee does not slide the way a real one does as it bends.
- One adult leg stands in for everyone. People differ, and so do injuries.
- Tunnels, screws and stitches show the idea of an operation, not a surgical plan.

## Files

```
src/core/      motion, stories, strands and layers: no page, no clock
src/content/   the 17 injuries, the parts, and the sources
src/view/      everything that draws or listens
src/main.js    starts it
data/          the leg
tools/         the scripts that built the leg from the two scans
```

| File | Job |
|---|---|
| [`src/core/pose.js`](src/core/pose.js) | Joint angles to bone positions |
| [`src/core/story.js`](src/core/story.js) | Steps to one pose at any moment |
| [`src/core/fibers.js`](src/core/fibers.js) | Strands, and how they break |
| [`src/core/swelling.js`](src/core/swelling.js) | Where fluid gathers |
| [`src/content/injuries/`](src/content/injuries) | What each injury says and does |
| [`src/content/sources.js`](src/content/sources.js) | Where each line came from |
| [`src/view/scene/theater.js`](src/view/scene/theater.js) | The leg on stage |
| [`src/view/scene/tissue.js`](src/view/scene/tissue.js) | How bone, muscle, cartilage and skin look |
| [`src/view/scene/props.js`](src/view/scene/props.js) | Grafts, stitches, screws, braces |

Plain JavaScript modules and [three.js](vendor/three/LICENSE), kept in the repository. No build step, and the page asks for nothing from other sites.

## Run It

```sh
git clone https://github.com/mannp09/sports-injury-explorer.git
cd sports-injury-explorer
npx serve .
```

Any static server works. Opening the file directly does not, because browsers block modules from `file://`.

```sh
npm test
```

The tests need Node 22 or newer and nothing else. They check that left is left and inner is inner, that each ligament gets longer in the motion it resists and not in the opposite one, that the MCL reaches 6 cm below the joint and the ATFL runs forward, that the kneecap stays outside the thigh bone, that no joint leaves its human range in any clip, and that every medical sentence has a source.

## License

The code is [MIT](LICENSE) © Mann Patel. That does not cover the leg: `data/` and `preview.png` keep the licenses of the two scans, in [DATA-LICENSES.md](DATA-LICENSES.md) and [data/LICENSE.txt](data/LICENSE.txt). three.js is under the [MIT License](vendor/three/LICENSE). The Manrope typeface is under the [SIL Open Font License](fonts/OFL.txt).
