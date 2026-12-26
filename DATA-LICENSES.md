# Where The Leg Comes From

The code in this repository is under the [MIT License](LICENSE). The leg is not. `data/leg.bin`, `data/leg.json` and the picture `preview.png` are made from two public scans of two different people, and each keeps its own license.

**Everything in `data/` has been modified.** The page serves the same terms at [`data/LICENSE.txt`](data/LICENSE.txt). The original scans are not in this repository. If you need the real thing, get it from the people who made it.

## BodyParts3D 4.0

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

- Home: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html
- License: https://creativecommons.org/licenses/by/4.0/
- Used for: the hip, the shafts of the thigh and shin bones, the ankle and foot bones, the muscles, the Achilles tendon and the skin.

## SPL Knee Atlas

By Jen Richolt, Marianna Jakab and Ron Kikinis, Surgical Planning Laboratory, Brigham and Women’s Hospital. Released September 2015, file version 2016-09.

- Home: https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html
- License: 3D Slicer Contribution and Software License Agreement, in full below.
- Used for: the bones, cartilage, both menisci, the ACL, PCL, MCL, LCL and patellar tendon at the knee.

## What Was Changed

| Step | Change |
|---|---|
| Size | The scanned knee was scaled to 98.7% and placed on the full leg by matching the thigh bones. Half of the points sit within 0.85 mm. The shin bones match within 0.98 mm. |
| Joining | The thigh and shin bones are the scanned knee at the joint, blended into the full leg away from it. The kneecap is the scanned one. |
| Moving | The lower leg and its muscles were moved to sit under the scanned joint. |
| Cleaning | Meshes were closed, smoothed and reduced to about 189,000 triangles, then stored as small whole numbers. |
| Menisci | Thin spots and slits left by the scan were filled, and the surface was grown by about half a millimeter, so a whole meniscus does not look torn. |
| MCL | The scan stops about 2.3 cm below the joint. The rest, down to 6 cm below it, was drawn. |
| Fibers | Ligaments and tendons that can tear were redrawn as bundles of strands inside their scanned shape. |
| Bending | Soft parts were given weights so they follow the bones. |

`tools/` holds the scripts that did this.

## What Was Drawn, Not Scanned

Neither scan has these, so they are bands between attachment points measured from landmarks on the bones. The page says so when you tap one.

| Band | Placed from |
|---|---|
| ATFL | Upper end from [Clanton and others, 2014](https://doi.org/10.2106/JBJS.M.00798). Direction and lower end from [Golanó and others, 2010](https://doi.org/10.1007/s00167-010-1100-x): forward and inward, almost level. |
| CFL | [Clanton and others, 2014](https://doi.org/10.2106/JBJS.M.00798) |
| PTFL and the deltoid | [Golanó and others, 2010](https://doi.org/10.1007/s00167-010-1100-x) |
| Syndesmosis, front and back | [Williams and others, 2015](https://doi.org/10.1177/0363546514554911) |
| Lower half of the MCL | [LaPrade and others, 2007](https://doi.org/10.2106/JBJS.F.01176) |
| MPFL | [Keeling and others, 2022](https://doi.org/10.1177/26350254221132570) |

## 3D Slicer License

All or portions of this licensed product (such portions are the “Software”) have been obtained under license from The Brigham and Women’s Hospital, Inc. and are subject to the following terms and conditions:

```
PART B. DOWNLOADING AGREEMENT - License from Brigham with Right to
Sublicense ("Software License").

1. As used in this Software License, "you" means the individual
   downloading and/or using, reproducing, modifying, displaying and/or
   distributing the Software and the institution or entity which
   employs or is otherwise affiliated with such individual in
   connection therewith. The Brigham and Women's Hospital,
   Inc. ("Brigham") hereby grants you, with right to sublicense, with
   respect to Brigham's rights in the software, and data, if any,
   which is the subject of this Software License (collectively, the
   "Software"), a royalty-free, non-exclusive license to use,
   reproduce, make derivative works of, display and distribute the
   Software, provided that:

(a) you accept and adhere to all of the terms and conditions of this
Software License;

(b) in connection with any copy of or sublicense of all or any portion
of the Software, all of the terms and conditions in this Software
License shall appear in and shall apply to such copy and such
sublicense, including without limitation all source and executable
forms and on any user documentation, prefaced with the following
words: "All or portions of this licensed product (such portions are
the "Software") have been obtained under license from The Brigham and
Women's Hospital, Inc. and are subject to the following terms and
conditions:"

(c) you preserve and maintain all applicable attributions, copyright
notices and licenses included in or applicable to the Software;

(d) modified versions of the Software must be clearly identified and
marked as such, and must not be misrepresented as being the original
Software; and

(e) you consider making, but are under no obligation to make, the
source code of any of your modifications to the Software freely
available to others on an open source basis.

2. The license granted in this Software License includes without
   limitation the right to (i) incorporate the Software into
   proprietary programs (subject to any restrictions applicable to
   such programs), (ii) add your own copyright statement to your
   modifications of the Software, and (iii) provide additional or
   different license terms and conditions in your sublicenses of
   modifications of the Software; provided that in each case your use,
   reproduction or distribution of such modifications otherwise
   complies with the conditions stated in this Software License.

3. This Software License does not grant any rights with respect to
   third party software, except those rights that Brigham has been
   authorized by a third party to grant to you, and accordingly you
   are solely responsible for (i) obtaining any permissions from third
   parties that you need to use, reproduce, make derivative works of,
   display and distribute the Software, and (ii) informing your
   sublicensees, including without limitation your end-users, of their
   obligations to secure any such required permissions.

4. The Software has been designed for research purposes only and has
   not been reviewed or approved by the Food and Drug Administration
   or by any other agency. YOU ACKNOWLEDGE AND AGREE THAT CLINICAL
   APPLICATIONS ARE NEITHER RECOMMENDED NOR ADVISED. Any
   commercialization of the Software is at the sole risk of the party
   or parties engaged in such commercialization. You further agree to
   use, reproduce, make derivative works of, display and distribute
   the Software in compliance with all applicable governmental laws,
   regulations and orders, including without limitation those relating
   to export and import control.

5. The Software is provided "AS IS" and neither Brigham nor any
   contributor to the software (each a "Contributor") shall have any
   obligation to provide maintenance, support, updates, enhancements
   or modifications thereto. BRIGHAM AND ALL CONTRIBUTORS SPECIFICALLY
   DISCLAIM ALL EXPRESS AND IMPLIED WARRANTIES OF ANY KIND INCLUDING,
   BUT NOT LIMITED TO, ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR
   A PARTICULAR PURPOSE AND NON-INFRINGEMENT. IN NO EVENT SHALL
   BRIGHAM OR ANY CONTRIBUTOR BE LIABLE TO ANY PARTY FOR DIRECT,
   INDIRECT, SPECIAL, INCIDENTAL, EXEMPLARY OR CONSEQUENTIAL DAMAGES
   HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY ARISING IN ANY WAY
   RELATED TO THE SOFTWARE, EVEN IF BRIGHAM OR ANY CONTRIBUTOR HAS
   BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. TO THE MAXIMUM
   EXTENT NOT PROHIBITED BY LAW OR REGULATION, YOU FURTHER ASSUME ALL
   LIABILITY FOR YOUR USE, REPRODUCTION, MAKING OF DERIVATIVE WORKS,
   DISPLAY, LICENSE OR DISTRIBUTION OF THE SOFTWARE AND AGREE TO
   INDEMNIFY AND HOLD HARMLESS BRIGHAM AND ALL CONTRIBUTORS FROM AND
   AGAINST ANY AND ALL CLAIMS, SUITS, ACTIONS, DEMANDS AND JUDGMENTS
   ARISING THEREFROM.

6. None of the names, logos or trademarks of Brigham or any of
   Brigham's affiliates or any of the Contributors, or any funding
   agency, may be used to endorse or promote products produced in
   whole or in part by operation of the Software or derived from or
   based on the Software without specific prior written permission
   from the applicable party.

7. Any use, reproduction or distribution of the Software which is not
   in accordance with this Software License shall automatically revoke
   all rights granted to you under this Software License and render
   Paragraphs 1 and 2 of this Software License null and void.

8. This Software License does not grant any rights in or to any
   intellectual property owned by Brigham or any Contributor except
   those rights expressly granted hereunder.

PART C. MISCELLANEOUS

This Agreement shall be governed by and construed in accordance with
the laws of The Commonwealth of Massachusetts without regard to
principles of conflicts of law. This Agreement shall supercede and
replace any license terms that you may have agreed to previously with
respect to Slicer.
```
