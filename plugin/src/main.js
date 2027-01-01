// SPDX-FileCopyrightText: 2027 Tommaso Monaco and the Kitchen Suite contributors
// SPDX-License-Identifier: GPL-3.0-or-later
// Loaded with Ladle: the tab, the empty panels and the words. Everything else (print.js) comes when the workspace is opened for the first time.
import { initGuide, sizeWindow } from './guide.js'; import en from './i18n/en.json'; import it from './i18n/it.json';
export function activate(ladle) {
  const T = window.kitchenI18n.strings({ en, it }), P = (id, title, icon) => ladle.addPanel(id, { title, icon, editors: ['print'] });
  ladle.addWorkspace({ id: 'print', name: T('ws'), desc: T('ws_desc') }, { L: ['prpages', 'prstyles'], R: ['prinsp'] });
  const panels = { styles: P('prstyles', T('styles'), 'text-select'), pages: P('prpages', T('pages'), 'layout-grid'), insp: P('prinsp', T('insp'), 'sliders-horizontal') }; let app = null;
  const ready = () => (app ||= import('./print.js').then((m) => m.start(ladle, T, panels)));
  const late = (f) => ready().then(f).catch((e) => { app = null; ladle.toast(T('err_start', { why: e.message }), 'warn'); console.error(e); });
  ladle.addMenuItem(T('pdf'), () => late((a) => a.openPdf()), 'download');   // from every workspace: artboards and paintings too
  ladle.addMenuItem(T('g_menu'), () => sizeWindow(), 'ruler'); initGuide(ladle, T);
  ladle.addMenuItem(T('i_menu'), () => late((a) => a.openIdml()), 'folder-open'); addEventListener('drop', (e) => { const f = [...e.dataTransfer?.files || []].find((q) => /\.(idml|indd|indt)$/i.test(q.name)); if (!f) return; e.preventDefault(); e.stopImmediatePropagation(); document.body.classList.remove('dropping'); late((a) => a.openIdml(f)); }, true);
  ladle.on('workspace', async () => { const here = ladle.workspace() === 'print'; if (!app && !here) return; try { const a = await ready(); window.LADLE_PRINT = a; a.show(ladle.workspace() === 'print'); } catch (e) { app = null; ladle.toast(T('err_start', { why: e.message }), 'warn'); console.error(e); } });
}
