/* by Stenly */
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeXss(val: string | null | undefined): string {
  if (!val) return "";
  let clean = val;
  clean = clean.replace(/<[^>]*>/g, "");
  clean = clean.replace(/javascript:/gi, "");
  clean = clean.replace(/onerror/gi, "on_error");
  clean = clean.replace(/onload/gi, "on_load");
  clean = clean.replace(/onclick/gi, "on_click");
  clean = clean.replace(/onmouseover/gi, "on_mouseover");
  clean = clean.replace(/onfocus/gi, "on_focus");
  clean = clean.replace(/onblur/gi, "on_blur");
  clean = clean.replace(/onchange/gi, "on_change");
  clean = clean.replace(/onkeydown/gi, "on_keydown");
  clean = clean.replace(/onkeyup/gi, "on_keyup");
  clean = clean.replace(/onkeypress/gi, "on_keypress");
  clean = clean.replace(/onsubmit/gi, "on_submit");
  clean = clean.replace(/onreset/gi, "on_reset");
  clean = clean.replace(/onselect/gi, "on_select");
  clean = clean.replace(/onunload/gi, "on_unload");
  clean = clean.replace(/onabort/gi, "on_abort");
  clean = clean.replace(/iframe/gi, "i_frame");
  clean = clean.replace(/script/gi, "s_cript");
  clean = clean.replace(/eval\(/gi, "eval_");
  clean = clean.replace(/expression\(/gi, "expression_");
  clean = clean.replace(/src=/gi, "src_disabled=");
  clean = clean.replace(/href=/gi, "href_disabled=");
  return clean;
}
