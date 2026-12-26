/* Prints the theory and practice sheets of every finished lesson to pdf/.   Serve the repo root on :8123, then: node revit/tools/pdf.js */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ colorScheme: 'light' }), U = 'http://localhost:8123/revit/';
  await p.goto(U); const L = await p.evaluate(() => Object.entries(COURSE).map(([k, l]) => [k, l.no]));
  for (const [id, no] of L) for (const [m, f] of [['theory', 'theorie'], ['print', 'praktijk']]) {
    await p.goto(U + `#${id}-${m}`); await p.reload({ waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(__dirname, '../pdf', `${no.replace('.', '-')}-${f}.pdf`), format: 'A4', printBackground: true, margin: { top: '16mm', bottom: '18mm', left: '17mm', right: '17mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font:8px sans-serif;width:100%;text-align:center;color:#555">Giwan Revit &nbsp; ${no} &nbsp; <span class="pageNumber"></span> / <span class="totalPages"></span></div>` });
  }
  await b.close();
})();
