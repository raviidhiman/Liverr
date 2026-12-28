import { categoryIconKey } from "../components/common/Icons";

export const CATEGORIES = [
  { name: "Graphics & Design", icon: "palette" },
  { name: "Digital Marketing", icon: "megaphone" },
  { name: "Writing & Translation", icon: "pen" },
  { name: "Video & Animation", icon: "film" },
  { name: "Music & Audio", icon: "music" },
  { name: "Programming & Tech", icon: "code" },
  { name: "Business", icon: "briefcase" },
  { name: "Data", icon: "chart" },
  { name: "Lifestyle", icon: "leaf" },
];

export const categoryIcon = (name) => categoryIconKey(name);
export const inr = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
export const errMsg = (e, fallback = "Something went wrong") => e?.response?.data?.message || e?.message || fallback;
export const dateFmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

export const STATUS = {
  awaiting_payment: { label: "Awaiting payment", cls: "bg-gray-100 text-gray-700" },
  in_progress: { label: "In progress", cls: "bg-gray-100 text-gray-700" },
  delivered: { label: "Delivered", cls: "bg-gray-100 text-gray-700" },
  revision: { label: "Revision requested", cls: "bg-[#f6efdf] text-[#7a5a12]" },
  completed: { label: "Completed", cls: "bg-[#e8f2ec] text-[#0b5f3a]" },
  cancelled: { label: "Cancelled", cls: "bg-[#f8ebe9] text-[#9d2a22]" },
};

// Flat paper tints for cover placeholders; no hue gradients.
const TONES = ["#ece5d8", "#e6e9e1", "#efe6dc", "#e4e6ea", "#ece3e2", "#e8e7dc"];
export const toneFor = (seed = "") => {
  let h = 0;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
};

// Kept for older imports: a flat paper tone instead of a coloured gradient.
export const gradientFor = (seed = "") => toneFor(seed);

// Resize an image in the browser and return a compact JPEG data URL (keeps DB documents small)
export const fileToDataUrl = (file, max = 900, quality = 0.8) =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file"));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
