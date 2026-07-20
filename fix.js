const fs = require('fs');
let content = fs.readFileSync('/app/applet/app/dashboard/status/page.tsx', 'utf8');
const replaceContent = `              <button
                onClick={() => {
                  router.push('/dashboard/warranty');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-warranty"
              >
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>Klaim Garansi</span>
              </button>`;

content = content.replace(/<span>Riwayat Sewa Server<\/span>\s*<\/button>/g, `<span>Riwayat Sewa Server</span>\n              </button>\n\n${replaceContent}`);
fs.writeFileSync('/app/applet/app/dashboard/status/page.tsx', content);

let content2 = fs.readFileSync('/app/applet/app/page.tsx', 'utf8');
// first clear any corrupted klaim garansi from page.tsx just in case
content2 = content2.replace(/<button\n\s*onClick={\(\) => {\n\s*router\.push\("\/dashboard\/warranty"\);\n\s*setIsSidebarOpen\(false\);\n\s*}\}\n\s*className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-\[11px\] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"\n\s*/g, '');
content2 = content2.replace(/id="menu-item-warranty"[\s\S]*?<span>Klaim Garansi<\/span>\n\s*<\/button>/g, '');

content2 = content2.replace(/<span>Riwayat Sewa Server<\/span>\s*<\/button>/g, `<span>Riwayat Sewa Server</span>\n              </button>\n\n${replaceContent}`);
fs.writeFileSync('/app/applet/app/page.tsx', content2);

