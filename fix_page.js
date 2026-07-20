const fs = require('fs');
let content2 = fs.readFileSync('/app/applet/app/page.tsx', 'utf8');

const replaceContent = `              <button
                onClick={() => {
                  router.push('/dashboard/history-servers');
                  setIsSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer text-left"
                id="menu-item-history-servers"
              >
                <Receipt className="w-4 h-4 text-slate-400" />
                <span>Riwayat Sewa Server</span>
              </button>
              
              <button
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

content2 = content2.replace(/<span>Riwayat Top Up<\/span>\s*<\/button>/g, `<span>Riwayat Top Up</span>\n              </button>\n\n${replaceContent}`);
fs.writeFileSync('/app/applet/app/page.tsx', content2);
