# Change Manifest

This manifest inventories the allowlisted audit package. Status values describe the working tree at collection time; they do not assert authorship or when a change was made. Many relevant files are untracked, so Git has no prior version for them. The root workspace and the nested `bakatkita-db` submodule have separate Git status/baselines.

- Missing allowlisted paths: none.
- Master Prompt v2 copied from the user-provided attachment; SHA-256: `e539d545d7a9f55f13e37623c4694105626ed0ea1346478d7bdc9c367d81447a`.
- Binary assets are copied as snapshots and do not appear in `SOURCE_DIFF.patch`.
- `app/page.jsx` is included only as context for footer anchor destinations. Its current diff is a broad homepage rewrite and is excluded from the Program Detail patch.
- Legacy mock checkout/payment files are included for review context and are not a Program payment provider.
- The worktree also has a Next.js version change in `package.json`/`package-lock.json` and unrelated dashboard/auth/design/documentation work. Those changes are not copied as feature code; no new dependency is attributed to Program Detail.
- Root and nested-submodule status snapshots are included. Other dirty/untracked files outside the allowlist are left out of the archive and were not changed during collection.

### Public Program Detail routes

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `app/(public)/program-belajar/[slug]/page.js` | `?? app/(public)/program-belajar/[slug]/page.js` | `source/app/(public)/program-belajar/[slug]/page.js` | `60b0b420547d9dd2a5c1bf06ff70be1bc1c1be2362358a4e8da9fedc6702a5ec` |
| `app/(public)/program-belajar/[slug]/loading.js` | `?? app/(public)/program-belajar/[slug]/loading.js` | `source/app/(public)/program-belajar/[slug]/loading.js` | `0d36b2ee24547cba92783fd5089b16fa931dd012d2c0b08a9ba9ccad4e69fef3` |
| `app/(public)/program-belajar/[slug]/not-found.js` | `?? app/(public)/program-belajar/[slug]/not-found.js` | `source/app/(public)/program-belajar/[slug]/not-found.js` | `8e4a68115a708eaaab54d9811f59b53d088af6cc367a43087f999cc7a6d68534` |
| `app/(public)/program-belajar/error.js` | `?? app/(public)/program-belajar/error.js` | `source/app/(public)/program-belajar/error.js` | `d59763012d5880bfd6cdd97a75efa0efa80ec3b631a4b38147a10b8d74b37ab0` |
| `app/(public)/program-belajar/layout.js` | `?? app/(public)/program-belajar/layout.js` | `source/app/(public)/program-belajar/layout.js` | `59f48ffa3c8646c88f942503fbed5acf5c8dc6e330b0465e007c8ccd17df639c` |
| `app/(public)/program-belajar/loading.js` | `?? app/(public)/program-belajar/loading.js` | `source/app/(public)/program-belajar/loading.js` | `f4a5bd9e6333e7d2a82e22a235faa738130e29a27cf4c587aea786209f525083` |
| `app/(public)/program-belajar/page.js` | `?? app/(public)/program-belajar/page.js` | `source/app/(public)/program-belajar/page.js` | `8fce6aa6ad239290d43249ca120b7ed9ee250aca8db0bc0a0f651ca92796a257` |
| `app/(public)/certificates/verify/[token]/page.js` | `?? app/(public)/certificates/verify/[token]/page.js` | `source/app/(public)/certificates/verify/[token]/page.js` | `eb96d33c41d0cd66d0c75decabd5c0c6f274db93c2236b9cd2b4e9929dc00993` |
| `app/(public)/login/page.js` | `M app/(public)/login/page.js` | `source/app/(public)/login/page.js` | `4071d772652092b15fe4bd0a491c455b20d902dab4706d9d2b59ca772316c348` |
| `app/(dashboard)/certificates/page.js` | `M app/(dashboard)/certificates/page.js` | `source/app/(dashboard)/certificates/page.js` | `9a53ed1fd8c607e4976faae74180dd374ffe61b226c2a9830b85020d87655cd9` |

### APIs: Program, enrollment, curriculum, certificate

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `app/api/enrollments/route.js` | `M app/api/enrollments/route.js` | `source/app/api/enrollments/route.js` | `da3081b9182488e9ee73731e96999480ad913858957e18bd6925e7d090d0da9b` |
| `app/api/auth/login/route.js` | `?? app/api/auth/login/route.js` | `source/app/api/auth/login/route.js` | `5c3810326bf264d8d1435ce09a1d9666d538c9f18068dca689bc00f382834c93` |
| `app/api/programs/route.js` | `?? app/api/programs/route.js` | `source/app/api/programs/route.js` | `b15d4767728b305379c56dcb4de34cba8a58bd8dc986d66296b9d1a9ac843fc5` |
| `app/api/programs/[id]/route.js` | `?? app/api/programs/[id]/route.js` | `source/app/api/programs/[id]/route.js` | `25c10b4216aa238edb22d08f9c25275bce68cf0cc27d8f651eb8fc52adaa6619` |
| `app/api/programs/[id]/progress/route.js` | `?? app/api/programs/[id]/progress/route.js` | `source/app/api/programs/[id]/progress/route.js` | `99acbe8388de4be2577374b2ffaa7500f71fd83a644a2b169cd4f2218326280d` |
| `app/api/programs/[id]/reviews/route.js` | `?? app/api/programs/[id]/reviews/route.js` | `source/app/api/programs/[id]/reviews/route.js` | `5db897c8c1d2f8721e9e198284cc08874c51280c9ea2e00207955de2b49baf47` |
| `app/api/programs/[id]/certificate/route.js` | `?? app/api/programs/[id]/certificate/route.js` | `source/app/api/programs/[id]/certificate/route.js` | `b75797e2c55c796c4a7edbde4e5820db882fad08c42cc54c1dc98697dbb8f758` |
| `app/api/programs/[id]/certificate/pdf/route.js` | `?? app/api/programs/[id]/certificate/pdf/route.js` | `source/app/api/programs/[id]/certificate/pdf/route.js` | `157454aef71d764175e0ba63b9cf0257322624424f70378033f85395b468e3f4` |
| `app/api/programs/[id]/claim-certificate/route.js` | `?? app/api/programs/[id]/claim-certificate/route.js` | `source/app/api/programs/[id]/claim-certificate/route.js` | `45d3e7d9915c3801758a505305a309cabf7f4e2db0fd9ae8ca7ef37bba4bc054` |
| `app/api/certificates/verify/[token]/route.js` | `?? app/api/certificates/verify/[token]/route.js` | `source/app/api/certificates/verify/[token]/route.js` | `5161547a1cb13ef0448acd43ed24e0b03337d2f370c8738bc46763e7676a9341` |
| `app/api/curriculum/program/[slug]/route.js` | `?? app/api/curriculum/program/[slug]/route.js` | `source/app/api/curriculum/program/[slug]/route.js` | `fc5784a25432a30d11e913877bbed883aaa4bd03fdde4be1c46ddda865e3b58b` |
| `app/api/curriculum/lesson/route.js` | `?? app/api/curriculum/lesson/route.js` | `source/app/api/curriculum/lesson/route.js` | `96e43de1a552cc05236a1c599940119efec20bf18f3060d3080a11be5bcf5deb` |
| `app/api/curriculum/quiz/route.js` | `?? app/api/curriculum/quiz/route.js` | `source/app/api/curriculum/quiz/route.js` | `e0e07a22ab938ba154d30dd49276d0c0a0cdf52bb8ed202777f453c33025259d` |

### Shared public chrome and Program UI

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `components/landing-page/landing-header.js` | `M components/landing-page/landing-header.js` | `source/components/landing-page/landing-header.js` | `cd75a6bf3c306e0962f32e51012cec9ff5b2f30f21a2b96c8bafafaa8c2fcb89` |
| `components/landing-page/public-footer.js` | `?? components/landing-page/public-footer.js` | `source/components/landing-page/public-footer.js` | `cc050bf180965312ae8fc8344aa6bcb95a76f181175b15c710b2fab72ca38753` |
| `components/landing-page/public-site-layout.js` | `?? components/landing-page/public-site-layout.js` | `source/components/landing-page/public-site-layout.js` | `7be326c1569387377e9c799cb92411b1bbc8eb1635e9e1c9c2dd876c89c4ccae` |
| `components/elearning/checkout-experience.js` | `?? components/elearning/checkout-experience.js` | `source/components/elearning/checkout-experience.js` | `9d286ddd974fa9b22b2b89f322f9de94ada5ba8b413353b04e6ee494513b285d` |
| `components/elearning/mock-purchase-dashboard-card.js` | `?? components/elearning/mock-purchase-dashboard-card.js` | `source/components/elearning/mock-purchase-dashboard-card.js` | `d6c8e1b0ad0df4ed75daa7b7669cec99912af872a9cb3a715f7d84f600ed8765` |
| `components/elearning/payment-success-experience.js` | `?? components/elearning/payment-success-experience.js` | `source/components/elearning/payment-success-experience.js` | `7aa1dacfaa0db29c8f729f72305c6ecd66dee2f4c45658a2eea37d9f66e426ba` |
| `components/elearning/program-card.js` | `?? components/elearning/program-card.js` | `source/components/elearning/program-card.js` | `84e07d478a73402bfa20770e8b2df64eef15429ae0171149e88ce4a780211d5e` |
| `components/elearning/program-catalog-browser.js` | `?? components/elearning/program-catalog-browser.js` | `source/components/elearning/program-catalog-browser.js` | `d63dcb58d6b8cc79ddcf39a97da22ddbb875897bec1789f46920b16c02a73260` |
| `components/elearning/program-certificate-access.js` | `?? components/elearning/program-certificate-access.js` | `source/components/elearning/program-certificate-access.js` | `eb5bf62a62eff6f030bf2e7c7ef52d66491d41270e1e18d032e0e3e3a06d8a22` |
| `components/elearning/program-curriculum-accordion.js` | `?? components/elearning/program-curriculum-accordion.js` | `source/components/elearning/program-curriculum-accordion.js` | `aa38f1f782f67545c52361fb57fc036f02b563ded012a8c76a706ea2bb2b1500` |
| `components/elearning/program-detail.js` | `?? components/elearning/program-detail.js` | `source/components/elearning/program-detail.js` | `a14ae5da3f2ca6a731beb8021eb688dfb381274b1541dad48f9ecda093f58d4a` |
| `components/elearning/program-enrollment-action.js` | `?? components/elearning/program-enrollment-action.js` | `source/components/elearning/program-enrollment-action.js` | `ce77a3545c82c653e0d99c60a683719c97cc2da7929f79c8586e528422e51b9c` |
| `components/elearning/program-header.js` | `?? components/elearning/program-header.js` | `source/components/elearning/program-header.js` | `eaf99b13a6d5c30588de908137ae0d7fe6380686f95367d9e7a13b46095b71dc` |
| `components/elearning/program-image.js` | `?? components/elearning/program-image.js` | `source/components/elearning/program-image.js` | `62a94a35d5758c380dbbe3c8ecff15f4634a14c7368392ea96234b4260c369f1` |
| `components/elearning/program-progress-status.js` | `?? components/elearning/program-progress-status.js` | `source/components/elearning/program-progress-status.js` | `4e86335e59da2d45f9b649fdea9151cf04e712f01cec2daa1b9148e691be3233` |
| `components/elearning/program-rating.js` | `?? components/elearning/program-rating.js` | `source/components/elearning/program-rating.js` | `5d1e1b7ecbb4bfb2a2f39a09e09a0697af1a5f2b5ab200ddb51a1d8ffad506f3` |

### Auth, data access, Program services

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `lib/auth/login.js` | `?? lib/auth/login.js` | `source/lib/auth/login.js` | `cb97240c3d1eefd09726445763b98c6c40d67b1a5f24b3ee165878553742cd81` |
| `lib/auth/login-redirect.js` | `?? lib/auth/login-redirect.js` | `source/lib/auth/login-redirect.js` | `40c13d46c6ae62a06513985c7962a994fa9cbfc61ae76e1de77a89ae1e64ef61` |
| `lib/auth/require-user.js` | `clean at snapshot` | `source/lib/auth/require-user.js` | `5a7ee283d0c9e6e72c3423366a2e69bfa11fb1b101b48770e574f0d2146f67bd` |
| `lib/auth/session.js` | `M lib/auth/session.js` | `source/lib/auth/session.js` | `c8a7bc196a3a97bd608df9c1513ce56e359163c3761ee017a19d462344d2d3b4` |
| `lib/auth/user.js` | `M lib/auth/user.js` | `source/lib/auth/user.js` | `401229190d1a074ca7bc669390b44ef5ed3b0ef82495105fa3ea8f0d4c6806fa` |
| `lib/db/connection.js` | `clean at snapshot` | `source/lib/db/connection.js` | `f6fd5f624322affec93d2881ddc3e2350a9d74c851c4eae9c305c8f0477814f4` |
| `lib/db/query.js` | `clean at snapshot` | `source/lib/db/query.js` | `1e17a1f0f87b65c0e5cf69cfa2f139db9fd9306f4e8e9cab65d1462d7572fbec` |
| `lib/programs/catalog-service.js` | `?? lib/programs/catalog-service.js` | `source/lib/programs/catalog-service.js` | `9533eb510fb85d0bec081f068266fe50ce32e9c35e1335c3ff8e0e431e95b0b1` |
| `lib/programs/certificate-contract.js` | `?? lib/programs/certificate-contract.js` | `source/lib/programs/certificate-contract.js` | `4b3253d7f451c31e0e3954c797d0fb9654a9004f166279daf14b13e4853d5240` |
| `lib/programs/certificate-pdf.js` | `?? lib/programs/certificate-pdf.js` | `source/lib/programs/certificate-pdf.js` | `2be705fe8e421add2a999b41f13d1a2e1de3f93f07c075fd19057925759befa9` |
| `lib/programs/certificate-service.js` | `?? lib/programs/certificate-service.js` | `source/lib/programs/certificate-service.js` | `81d7d6ff0bf161ac8deb18c8749128441dc34d89927a8b87e3f9eaab3ab031d7` |
| `lib/programs/enrollment-contract.js` | `?? lib/programs/enrollment-contract.js` | `source/lib/programs/enrollment-contract.js` | `8b59d31d8041badc833233b2c9d9d4de538e12d52600d15338fcd15206fa990b` |
| `lib/programs/format-price.js` | `?? lib/programs/format-price.js` | `source/lib/programs/format-price.js` | `e03285b0ced7297f6c6d77c264fae6cf0b70c6ee37ecfb5a9a77d7e592147f35` |
| `lib/programs/program-images.js` | `?? lib/programs/program-images.js` | `source/lib/programs/program-images.js` | `d864358684d206df9cbaad3d3ae798deb2f5dee1276c94ded6f017b07be69638` |
| `lib/programs/program-service.js` | `?? lib/programs/program-service.js` | `source/lib/programs/program-service.js` | `1198e3282f8eef99ce70c9ac2f409dff7c631c3f4309e5dc0ef0d9aa8731afe4` |
| `lib/programs/review-contract.js` | `?? lib/programs/review-contract.js` | `source/lib/programs/review-contract.js` | `114f76ef11a60dc8d0cdff3c5591324be8aeed4a6e718c829be7a89cd90aa728` |
| `lib/programs/review-display.js` | `?? lib/programs/review-display.js` | `source/lib/programs/review-display.js` | `cb28eb46d45ce239d8a372fedcee8fe8d15b160086af3b72234097c5f414d91e` |
| `lib/programs/review-service.js` | `?? lib/programs/review-service.js` | `source/lib/programs/review-service.js` | `a1e824ada68e2afcf4c1da341e8adf4868df0ced30f7146c59ae3ca6e0d71ebc` |
| `lib/elearning/curriculum-contract.js` | `?? lib/elearning/curriculum-contract.js` | `source/lib/elearning/curriculum-contract.js` | `91265656c617d3d3aba559fa021c6ca34fab6116bee770a05b04b992d81dfd0b` |
| `lib/elearning/curriculum-service.js` | `?? lib/elearning/curriculum-service.js` | `source/lib/elearning/curriculum-service.js` | `e9db432cda17f9e49d652ca61c7d4382571745fb2d2d42caf64b3257c90780e1` |
| `lib/elearning/mock-purchase-service.js` | `?? lib/elearning/mock-purchase-service.js` | `source/lib/elearning/mock-purchase-service.js` | `4541899b0e698da71c23109b29e83ea99a9df0225eb593378238439228d44043` |
| `app/checkout/[slug]/page.js` | `?? app/checkout/[slug]/page.js` | `source/app/checkout/[slug]/page.js` | `096b82104009a2a0d0c93f47e8296b3a5f6913b50ea66161a0c5e577830855b1` |
| `app/pembayaran/sukses/[transactionId]/page.js` | `?? app/pembayaran/sukses/[transactionId]/page.js` | `source/app/pembayaran/sukses/[transactionId]/page.js` | `90950d5060ad8e90915c0560136fc5d809e63669086dc406ae599d1331499e0d` |

### Tests (including verification inputs)

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `tests/certificate-claim-contract.test.js` | `?? tests/certificate-claim-contract.test.js` | `source/tests/certificate-claim-contract.test.js` | `ebfaba3dddfbd0d0f865d09b5d3babde45eec5ba13ed9ffaf5cface240323343` |
| `tests/curriculum-contract.test.js` | `?? tests/curriculum-contract.test.js` | `source/tests/curriculum-contract.test.js` | `547e19fafdbfe2be5775049b6eb9c587cbaba376862a993a597a21a9c95168ab` |
| `tests/elearning-mock-purchase.test.js` | `?? tests/elearning-mock-purchase.test.js` | `source/tests/elearning-mock-purchase.test.js` | `c1f893a05de4d773837af5de6b9aca411beee7ccd3c3439229ebe7bbea40c0e8` |
| `tests/program-detail-display-contract.test.js` | `?? tests/program-detail-display-contract.test.js` | `source/tests/program-detail-display-contract.test.js` | `da95ab63650f3c7344bad7109d23d8fee1ec53cf7f7a7a0759d94f569b641441` |
| `tests/program-enrollment-contract.test.js` | `?? tests/program-enrollment-contract.test.js` | `source/tests/program-enrollment-contract.test.js` | `8042373dcf9e800072ed829f28a256b76cc008973a6bdb7bf306f5bea55f1451` |
| `tests/program-image-map.test.js` | `?? tests/program-image-map.test.js` | `source/tests/program-image-map.test.js` | `e0a440ba62e8a1121fb7b471dbdbb66807140538d8d7b074d5f06b00a1446c5a` |
| `tests/program-review-contract.test.js` | `?? tests/program-review-contract.test.js` | `source/tests/program-review-contract.test.js` | `d8d6231fa59c9b13cd803f98aed8b934d618ee03b0cf2d83cbfcdc5e1f31ca85` |

### Schema and proposed migration snapshots

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `bakatkita-db/db/contract/schema-contract.json` | `M db/contract/schema-contract.json` | `source/bakatkita-db/db/contract/schema-contract.json` | `95a459388f8e68231c9ed1bbe99f825e9a988c56829323b6e7e189f62faa3d22` |
| `bakatkita-db/db/contract/target-schema-contract.json` | `?? db/contract/target-schema-contract.json` | `source/bakatkita-db/db/contract/target-schema-contract.json` | `e40127d6666bb628c5965a2d747f53e1020cfa14a7e5c2a71ede668fbf4c2e21` |
| `docs/proposed-migrations/0013_program_payment_uniqueness.draft.sql` | `?? docs/proposed-migrations/0013_program_payment_uniqueness.draft.sql` | `source/docs/proposed-migrations/0013_program_payment_uniqueness.draft.sql` | `fb526617925fe6080c18827387b2c96979130cd708601bedca195bc88156f5b0` |

### Context-only source snapshot (its broad unrelated diff is excluded)

| Repository path | Git state at collection | Packaged path | SHA-256 |
|---|---|---|---|
| `app/page.jsx` | `M app/page.jsx` | `source/app/page.jsx` | `bd4d4c799ae1085832c1f931891a0fdf5cff88319c3d457ff56db88d3397491c` |

- Asset `public/images/branding/bakatkita-logo-transparent.png` ? copied to `assets/public/images/branding/bakatkita-logo-transparent.png`, SHA-256 `fd0a0ea4ab8a4a2893bee209d62665b704eebedadc84c396be926e4358156a41`.

- Asset `public/images/section-04-elearning/section4_course_html_css.png` ? copied to `assets/public/images/section-04-elearning/section4_course_html_css.png`, SHA-256 `696b1371c5c9e7920934a03532f4377225672e062086e81cf2203d4ae4886e92`.

- Asset `public/images/section-04-elearning/section4_course_javascript.png` ? copied to `assets/public/images/section-04-elearning/section4_course_javascript.png`, SHA-256 `8fea6f9a0fb4e590e8f8396e174b2104cd46b81ae1af5b8acb3cbec5a00273eb`.

- Asset `public/images/section-04-elearning/section4_course_react.png` ? copied to `assets/public/images/section-04-elearning/section4_course_react.png`, SHA-256 `b0ecd5e436c41b5a565f3db13e066ed1e2c924e14ca482e45d9deb5b8336ef5c`.

- Asset `public/images/section-04-elearning/section4_course_backend.png` ? copied to `assets/public/images/section-04-elearning/section4_course_backend.png`, SHA-256 `4b380a55a630ae06d23c511b30ab817d83ca73d1267c4a61bbcd5c71c427bdbc`.

- Asset `public/images/section-04-elearning/section4_course_uiux_fundamentals.png` ? copied to `assets/public/images/section-04-elearning/section4_course_uiux_fundamentals.png`, SHA-256 `c4f7ff40beeac5e6f52f39ad79f7a6a8edd8373e90ed9f71759379cc82adcb68`.

- Asset `public/images/section-04-elearning/section4_course_figma_prototyping.jpg` ? copied to `assets/public/images/section-04-elearning/section4_course_figma_prototyping.jpg`, SHA-256 `d8507ff4df304cd9aa2b966163c183d8f1f2912435845a226bdb32301896ee24`.

- Asset `public/images/section-04-elearning/section4_course_design_system.png` ? copied to `assets/public/images/section-04-elearning/section4_course_design_system.png`, SHA-256 `cdef8339f5a6be9a683c3522553179cfc0616f279fa98db69fdab6f68957ae06`.

- Asset `public/images/section-04-elearning/section4_course_excel.png` ? copied to `assets/public/images/section-04-elearning/section4_course_excel.png`, SHA-256 `6d6b89041d7242289f4bc2dfbbe2c72d0e6cac621c2839facc095faa900ff967`.

- Asset `public/images/section-04-elearning/section4_course_sql.png` ? copied to `assets/public/images/section-04-elearning/section4_course_sql.png`, SHA-256 `efcc288b2675f0334cc1c99df04291bda23f721ac0baf4693bbffa5e63ec259f`.

- Asset `public/images/section-04-elearning/section4_course_powerbi.png` ? copied to `assets/public/images/section-04-elearning/section4_course_powerbi.png`, SHA-256 `bd5280cdbf86160d697d3381873d827b46423bdad4e77230c0c7e0e4e3caaf53`.

- Reference `docs/phase-04/PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md` ? copied to `references/docs/phase-04/PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md`, SHA-256 `ceb9dffcad2608398f72dbb6bc4305d5114ef252d8e2a8033878a7366c8a6b95`.

- Reference `docs/phase-04/PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md` ? copied to `references/docs/phase-04/PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md`, SHA-256 `e9d271e05654e22792abd1b582c4df1750bef86db39cb89cc04b65a5c8c92ec6`.

- Reference `docs/phase-04/PHASE_04_1_LESSON_PROGRESS_STATE_MACHINE_DESIGN.md` ? copied to `references/docs/phase-04/PHASE_04_1_LESSON_PROGRESS_STATE_MACHINE_DESIGN.md`, SHA-256 `723b10700ef79c5faa066fbe53c54c6a0d6ab2bbc7b490bf7ebe196280c84399`.

- Reference `docs/phase-04/PHASE_04_1_PROGRAM_CATALOG_ENROLLMENT_PHYSICAL_SCHEMA.md` ? copied to `references/docs/phase-04/PHASE_04_1_PROGRAM_CATALOG_ENROLLMENT_PHYSICAL_SCHEMA.md`, SHA-256 `da1163f4be35690a52c0d717dc2a478a5a91ba27afa838c500ac587c40b8981c`.

- Reference `docs/database/PHASE_03_RECOVERY_RUNBOOK.md` ? copied to `references/docs/database/PHASE_03_RECOVERY_RUNBOOK.md`, SHA-256 `12f58f1535e9abb18d90225e2df84f016daf76337ae2553f53ea445ffc2a2317`.

- Reference `docs/database/PHASE_03_MIGRATION_PLAN.md` ? copied to `references/docs/database/PHASE_03_MIGRATION_PLAN.md`, SHA-256 `7e31b6ec7e0332d014cb2cf99f9404a1c13863cc719210e913e4e848975f4abe`.

- Reference `docs/srs/phase-2-curriculum/DECISION_LOG.md` ? copied to `references/docs/srs/phase-2-curriculum/DECISION_LOG.md`, SHA-256 `22ba9fe83efbb0a5f63d36c373180cbcb777c5562089fd3ee1ef8060d088b2b1`.
