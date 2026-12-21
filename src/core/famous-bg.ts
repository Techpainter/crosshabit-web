/* Gegenereerd door scripts/build-backgrounds.py uit scripts/backgrounds.json. Niet met de hand wijzigen. */
/** Welke kant van een liggend beeld zichtbaar blijft als het scherm smaller is dan het beeld. */
export type BgFocus = 'left' | 'center' | 'right'
/** Eén liggend beeld (tablet en computer). */
export interface BgShot { src: string; focus: BgFocus }
/** Per bekende persoon: [l] liggende beelden en [p] staande (telefoon, 1080 breed; de 1440-versie heeft dezelfde naam met -1440), in vaste volgorde. */
export interface FamousBg { l: BgShot[]; p: string[] }
export const FAMOUS_BG: Record<string, FamousBg> = {
  armstrong: {
    l: [
      { src: "imageviewer/img/armstrong-l1-ced27b52.webp", focus: "right" },
      { src: "imageviewer/img/armstrong-l2-5d0956e0.webp", focus: "left" },
      { src: "imageviewer/img/armstrong-l3-80c6b741.webp", focus: "center" },
    ],
    p: [
      "imageviewer/img/armstrong-p1-7e6b5722-1080.webp",
      "imageviewer/img/armstrong-p2-eb92ed73-1080.webp",
      "imageviewer/img/armstrong-p3-c39b6c0d-1080.webp",
    ],
  },
  babbage: {
    l: [
      { src: "imageviewer/img/babbage-l1-1ba395e9.webp", focus: "left" },
      { src: "imageviewer/img/babbage-l2-41061150.webp", focus: "right" },
      { src: "imageviewer/img/babbage-l3-d8e6279f.webp", focus: "right" },
      { src: "imageviewer/img/babbage-l4-523d0d11.webp", focus: "center" },
    ],
    p: [
      "imageviewer/img/babbage-p1-76b8ac2f-1080.webp",
      "imageviewer/img/babbage-p2-45c43cd0-1080.webp",
      "imageviewer/img/babbage-p3-02f83195-1080.webp",
      "imageviewer/img/babbage-p4-7bdc4628-1080.webp",
    ],
  },
  beethoven: {
    l: [
      { src: "imageviewer/img/beethoven-l1-e0658a49.webp", focus: "left" },
      { src: "imageviewer/img/beethoven-l2-aa1e3450.webp", focus: "right" },
      { src: "imageviewer/img/beethoven-l3-c4ff4d43.webp", focus: "right" },
      { src: "imageviewer/img/beethoven-l4-8af42c02.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/beethoven-p1-4b6b07a7-1080.webp",
      "imageviewer/img/beethoven-p2-a2638c2c-1080.webp",
      "imageviewer/img/beethoven-p3-93a0ea02-1080.webp",
      "imageviewer/img/beethoven-p4-2bd254e8-1080.webp",
    ],
  },
  dahl: {
    l: [
      { src: "imageviewer/img/dahl-l1-f1bf2908.webp", focus: "left" },
      { src: "imageviewer/img/dahl-l2-b62dfc58.webp", focus: "right" },
    ],
    p: [
      "imageviewer/img/dahl-p1-ac87c71f-1080.webp",
      "imageviewer/img/dahl-p2-7f6498f1-1080.webp",
    ],
  },
  dali: {
    l: [
      { src: "imageviewer/img/dali-l1-0514a4e9.webp", focus: "left" },
      { src: "imageviewer/img/dali-l2-849ece76.webp", focus: "center" },
      { src: "imageviewer/img/dali-l3-3af8961c.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/dali-p1-e2df9934-1080.webp",
      "imageviewer/img/dali-p2-6d373263-1080.webp",
      "imageviewer/img/dali-p3-92642f70-1080.webp",
    ],
  },
  darwin: {
    l: [
      { src: "imageviewer/img/darwin-l1-8e3af930.webp", focus: "right" },
      { src: "imageviewer/img/darwin-l2-3036d954.webp", focus: "left" },
      { src: "imageviewer/img/darwin-l3-40fd0275.webp", focus: "left" },
      { src: "imageviewer/img/darwin-l4-24f7deee.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/darwin-p1-b713a013-1080.webp",
      "imageviewer/img/darwin-p2-4016f16d-1080.webp",
      "imageviewer/img/darwin-p3-013979d9-1080.webp",
      "imageviewer/img/darwin-p4-e975261f-1080.webp",
    ],
  },
  davinci: {
    l: [
      { src: "imageviewer/img/davinci-l1-d199fcf5.webp", focus: "left" },
      { src: "imageviewer/img/davinci-l2-02e91998.webp", focus: "left" },
      { src: "imageviewer/img/davinci-l3-58769593.webp", focus: "right" },
      { src: "imageviewer/img/davinci-l4-75d13f4c.webp", focus: "center" },
    ],
    p: [
      "imageviewer/img/davinci-p1-c606fa47-1080.webp",
      "imageviewer/img/davinci-p2-df19bf1a-1080.webp",
      "imageviewer/img/davinci-p3-ca1d2e4e-1080.webp",
      "imageviewer/img/davinci-p4-1b9aff21-1080.webp",
    ],
  },
  einstein: {
    l: [
      { src: "imageviewer/img/einstein-l1-05602b39.webp", focus: "left" },
      { src: "imageviewer/img/einstein-l2-6f0db6a4.webp", focus: "left" },
      { src: "imageviewer/img/einstein-l3-92ad6ad4.webp", focus: "left" },
      { src: "imageviewer/img/einstein-l4-1f7059e8.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/einstein-p1-adb05080-1080.webp",
      "imageviewer/img/einstein-p2-aa3e0f34-1080.webp",
      "imageviewer/img/einstein-p3-0c448605-1080.webp",
      "imageviewer/img/einstein-p4-b8e186db-1080.webp",
    ],
  },
  franklin: {
    l: [
      { src: "imageviewer/img/franklin-l1-5b8756c7.webp", focus: "left" },
      { src: "imageviewer/img/franklin-l2-8a206c13.webp", focus: "left" },
      { src: "imageviewer/img/franklin-l3-bba253ce.webp", focus: "left" },
      { src: "imageviewer/img/franklin-l4-05f7bc10.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/franklin-p1-24f2841b-1080.webp",
      "imageviewer/img/franklin-p2-1503034a-1080.webp",
      "imageviewer/img/franklin-p3-5fa9edcb-1080.webp",
      "imageviewer/img/franklin-p4-0d58cd4c-1080.webp",
    ],
  },
  gandhi: {
    l: [
      { src: "imageviewer/img/gandhi-l1-c67002eb.webp", focus: "right" },
      { src: "imageviewer/img/gandhi-l2-0f700158.webp", focus: "right" },
      { src: "imageviewer/img/gandhi-l3-05094f11.webp", focus: "right" },
      { src: "imageviewer/img/gandhi-l4-f422ee8f.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/gandhi-p1-cf1f2907-1080.webp",
      "imageviewer/img/gandhi-p2-487e4f9b-1080.webp",
      "imageviewer/img/gandhi-p3-7512d4f7-1080.webp",
      "imageviewer/img/gandhi-p4-bee92077-1080.webp",
    ],
  },
  kafka: {
    l: [
      { src: "imageviewer/img/kafka-l1-99e53cf6.webp", focus: "left" },
      { src: "imageviewer/img/kafka-l2-c711f16e.webp", focus: "center" },
      { src: "imageviewer/img/kafka-l3-0c553e38.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/kafka-p1-0e37f6b9-1080.webp",
      "imageviewer/img/kafka-p2-68ebd80f-1080.webp",
      "imageviewer/img/kafka-p3-729533cc-1080.webp",
    ],
  },
  kant: {
    l: [
      { src: "imageviewer/img/kant-l1-fb2b6ee4.webp", focus: "left" },
      { src: "imageviewer/img/kant-l2-0ddc30a1.webp", focus: "left" },
      { src: "imageviewer/img/kant-l3-0954e546.webp", focus: "center" },
      { src: "imageviewer/img/kant-l4-4cf1a2a3.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/kant-p1-74042385-1080.webp",
      "imageviewer/img/kant-p2-a8823728-1080.webp",
      "imageviewer/img/kant-p3-e6c4c984-1080.webp",
      "imageviewer/img/kant-p4-0c555948-1080.webp",
    ],
  },
  monet: {
    l: [
      { src: "imageviewer/img/monet-l1-e8f4f51a.webp", focus: "left" },
      { src: "imageviewer/img/monet-l2-df7c20d6.webp", focus: "left" },
      { src: "imageviewer/img/monet-l3-6c296654.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/monet-p1-da3ea87f-1080.webp",
      "imageviewer/img/monet-p2-372c237c-1080.webp",
      "imageviewer/img/monet-p3-b1a8bc71-1080.webp",
    ],
  },
  murakami: {
    l: [
      { src: "imageviewer/img/murakami-l1-6fa86cdd.webp", focus: "center" },
      { src: "imageviewer/img/murakami-l2-d66b4f0b.webp", focus: "center" },
      { src: "imageviewer/img/murakami-l3-a4133ea0.webp", focus: "left" },
      { src: "imageviewer/img/murakami-l4-ce730b50.webp", focus: "right" },
    ],
    p: [
      "imageviewer/img/murakami-p1-db059fbd-1080.webp",
      "imageviewer/img/murakami-p2-c099274b-1080.webp",
      "imageviewer/img/murakami-p3-69afca1f-1080.webp",
      "imageviewer/img/murakami-p4-ba02ca70-1080.webp",
    ],
  },
  tesla: {
    l: [
      { src: "imageviewer/img/tesla-l1-9478e759.webp", focus: "left" },
      { src: "imageviewer/img/tesla-l2-57fbdf21.webp", focus: "right" },
      { src: "imageviewer/img/tesla-l3-5c5bd5f8.webp", focus: "left" },
      { src: "imageviewer/img/tesla-l4-33dae061.webp", focus: "right" },
    ],
    p: [
      "imageviewer/img/tesla-p1-7624d832-1080.webp",
      "imageviewer/img/tesla-p2-8e9f8715-1080.webp",
      "imageviewer/img/tesla-p3-5fad50cd-1080.webp",
      "imageviewer/img/tesla-p4-499a557a-1080.webp",
    ],
  },
  vangogh: {
    l: [
      { src: "imageviewer/img/vangogh-l1-e9b93a77.webp", focus: "right" },
      { src: "imageviewer/img/vangogh-l2-5284be19.webp", focus: "left" },
      { src: "imageviewer/img/vangogh-l3-99c661df.webp", focus: "left" },
    ],
    p: [
      "imageviewer/img/vangogh-p1-da29efe9-1080.webp",
      "imageviewer/img/vangogh-p2-812788dd-1080.webp",
      "imageviewer/img/vangogh-p3-45a3eec3-1080.webp",
    ],
  },
}
