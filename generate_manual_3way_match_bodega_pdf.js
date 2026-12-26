const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const manualsRoot = path.join(__dirname, 'Manuales de usuarios NyTEX');
const outDir = path.join(manualsRoot, 'Control de Diferencias Bodega vs Factura (3-Way Match)');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log('🚀 Iniciando compilación del Manual Imprimible PDF: Control de Diferencias Bodega vs. Factura (3-Way Match)...');

const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>ERP NyTEX — Manual de Usuario: Control de Diferencias Bodega vs. Factura (3-Way Match)</title>
  <style>
    :root {
      --primary: #0A2540;
      --secondary: #006EAD;
      --teal: #0F766E;
      --accent: #D97706;
      --success: #059669;
      --danger: #DC2626;
      --rose: #BE123C;
      --text: #1E293B;
      --text-muted: #64748B;
      --bg-light: #F8FAFC;
      --border: #E2E8F0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
      color: var(--text);
      line-height: 1.55;
      font-size: 9.8pt;
      background-color: #FFFFFF;
    }

    .page-break {
      page-break-before: always;
    }

    /* Portada */
    .cover-container {
      padding: 42px 34px 36px 34px;
      border-top: 8px solid var(--primary);
      border-bottom: 4px solid var(--secondary);
      background: linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 55%);
      border-radius: 8px;
    }

    .cover-badge {
      display: inline-block;
      background: #E0F2FE;
      color: #0369A1;
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.9px;
      padding: 5px 12px;
      border-radius: 6px;
      margin-bottom: 18px;
      border: 1px solid #BAE6FD;
    }

    .cover-title {
      font-size: 24pt;
      font-weight: 900;
      color: var(--primary);
      line-height: 1.18;
      margin-bottom: 12px;
    }

    .cover-subtitle {
      font-size: 11.5pt;
      color: var(--text-muted);
      font-weight: 500;
      margin-bottom: 26px;
      line-height: 1.45;
    }

    .tech-sheet {
      background: #FFFFFF;
      border: 1px solid var(--border);
      border-left: 5px solid var(--secondary);
      border-radius: 8px;
      padding: 16px 20px;
      margin-top: 18px;
      font-size: 8.8pt;
    }

    .tech-sheet h4 {
      color: var(--primary);
      font-size: 9.5pt;
      font-weight: 800;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .tech-sheet-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 18px;
    }

    .tech-sheet-item strong {
      color: var(--primary);
    }

    .pillars-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
      margin-top: 22px;
    }

    .pillar-card {
      border-radius: 8px;
      padding: 12px 14px;
      border: 1px solid var(--border);
      background: #FFFFFF;
    }

    .pillar-card.emerald { border-top: 4px solid #10B981; background: #F0FDF4; }
    .pillar-card.indigo  { border-top: 4px solid #4F46E5; background: #EEF2FF; }
    .pillar-card.rose    { border-top: 4px solid #E11D48; background: #FFF1F2; }

    .pillar-title {
      font-weight: 800;
      font-size: 9pt;
      color: var(--primary);
      margin-bottom: 4px;
    }

    .pillar-text {
      font-size: 8.2pt;
      color: #334155;
      line-height: 1.4;
    }

    /* Encabezados */
    h1 {
      color: var(--primary);
      font-size: 15pt;
      font-weight: 800;
      border-bottom: 2px solid var(--border);
      padding-bottom: 5px;
      margin-top: 24px;
      margin-bottom: 12px;
      page-break-after: avoid;
    }

    h2 {
      color: var(--secondary);
      font-size: 11.8pt;
      font-weight: 700;
      margin-top: 18px;
      margin-bottom: 8px;
      page-break-after: avoid;
    }

    h3 {
      color: var(--primary);
      font-size: 10.2pt;
      font-weight: 700;
      margin-top: 13px;
      margin-bottom: 5px;
      page-break-after: avoid;
    }

    p {
      margin-bottom: 9px;
      text-align: justify;
    }

    ul, ol {
      margin-left: 18px;
      margin-bottom: 12px;
    }

    li {
      margin-bottom: 5px;
    }

    /* TOC */
    .toc-list {
      list-style: none;
      margin-left: 0;
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
    }

    .toc-list li {
      padding: 8px 14px;
      margin: 0;
      border-bottom: 1px solid var(--border);
      font-weight: 600;
      font-size: 9.5pt;
      color: var(--primary);
      background: #FFFFFF;
    }

    .toc-list li:nth-child(even) {
      background: #F8FAFC;
    }

    .toc-list li:last-child {
      border-bottom: none;
    }

    /* Callouts */
    .callout {
      border-radius: 8px;
      padding: 12px 16px;
      margin: 14px 0;
      font-size: 9pt;
      border-left: 4px solid;
      page-break-inside: avoid;
    }

    .callout-success { background: #F0FDF4; border-color: #10B981; color: #064E3B; }
    .callout-warning { background: #FFFBEB; border-color: #D97706; color: #78350F; }
    .callout-danger  { background: #FFF1F2; border-color: #E11D48; color: #881337; }
    .callout-info    { background: #EFF6FF; border-color: #2563EB; color: #1E3A8A; }

    .callout-title {
      font-weight: 800;
      font-size: 9.5pt;
      margin-bottom: 5px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }

    /* Badges UI */
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 7.8pt;
      font-weight: 800;
      border: 1px solid;
      white-space: nowrap;
    }

    .badge-amber   { background: #FEF3C7; color: #92400E; border-color: #FCD34D; }
    .badge-rose    { background: #FFE4E6; color: #881337; border-color: #FDA4AF; }
    .badge-emerald { background: #D1FAE5; color: #065F46; border-color: #6EE7B7; }
    .badge-slate   { background: #F1F5F9; color: #475569; border-color: #CBD5E1; }
    .badge-indigo  { background: #E0E7FF; color: #3730A3; border-color: #A5B4FC; }

    /* Step cards */
    .step-card {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      padding: 10px 13px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #FFFFFF;
      margin-bottom: 8px;
      page-break-inside: avoid;
    }

    .step-num {
      flex-shrink: 0;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--secondary);
      color: #FFFFFF;
      font-weight: 800;
      font-size: 9.5pt;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 1px;
    }

    .step-num.emerald { background: #059669; }
    .step-num.rose    { background: #BE123C; }

    .step-body {
      flex: 1;
      font-size: 9pt;
    }

    .step-body strong.step-title {
      color: var(--primary);
      display: block;
      margin-bottom: 2px;
      font-size: 9.5pt;
    }

    /* Diagrama de flujo */
    .flow-box {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      background: #F8FAFC;
      margin: 14px 0;
      page-break-inside: avoid;
    }

    .flow-stage {
      background: #FFFFFF;
      border: 1.5px solid #CBD5E1;
      border-radius: 8px;
      padding: 9px 12px;
      font-size: 8.6pt;
    }

    .flow-stage.phase1 { border-left: 5px solid #0284C7; }
    .flow-stage.phase2 { border-left: 5px solid #D97706; }
    .flow-stage.phase3 { border-left: 5px solid #E11D48; background: #FFF1F2; }

    .flow-arrow {
      text-align: center;
      font-size: 13pt;
      font-weight: 900;
      color: #64748B;
      line-height: 1.1;
      margin: 4px 0;
    }

    .flow-split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 4px;
    }

    .flow-branch {
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 8.4pt;
      border: 1.5px solid;
    }

    .flow-branch.opt-a { background: #ECFDF5; border-color: #10B981; }
    .flow-branch.opt-b { background: #FFF1F2; border-color: #F43F5E; }

    /* Tablas */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0 16px 0;
      font-size: 8.4pt;
      page-break-inside: avoid;
    }

    th {
      background: var(--primary);
      color: #FFFFFF;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 7.7pt;
      letter-spacing: 0.4px;
      padding: 7px 9px;
      text-align: left;
      border: 1px solid var(--primary);
    }

    td {
      padding: 6.5px 9px;
      border: 1px solid var(--border);
      vertical-align: top;
    }

    tr:nth-child(even) td {
      background-color: var(--bg-light);
    }

    tr.total-row td {
      background-color: #E0F2FE !important;
      font-weight: 800;
      color: var(--primary);
    }

    .font-mono {
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 8.3pt;
    }

    .text-right { text-align: right; }
    .text-center { text-align: center; }

    .faq-item {
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 9px;
      background: #FFFFFF;
      page-break-inside: avoid;
    }

    .faq-q {
      font-weight: 800;
      color: var(--primary);
      font-size: 9.4pt;
      margin-bottom: 4px;
    }

    .faq-a {
      font-size: 8.9pt;
      color: #334155;
      margin: 0;
    }

    .footer-sign {
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      font-size: 8pt;
      color: var(--text-muted);
      text-align: center;
    }
  </style>
</head>
<body>

  <!-- ===================================================================== -->
  <!-- PORTADA                                                               -->
  <!-- ===================================================================== -->
  <div class="cover-container">
    <div class="cover-badge">ERP NyTEX • Circuito Procure-to-Pay (P2P) &amp; Record-to-Report (R2R)</div>
    <div class="cover-title">Manual de Usuario:<br>Control de Diferencias en Recepción de Bodega vs. Factura (3-Way Match)</div>
    <div class="cover-subtitle">
      Guía Operativa Oficial para Recepción Física en Bodega [3] de Órdenes de Compra (<span class="font-mono">OC-PO</span>) en 2 Pasos
      y Facturas DTE del Buzón Compartido ([4] Compras ↔ [12] Contabilidad), Cuenta Puente <span class="font-mono">1104-09</span>,
      Retención Automática en CxP [9], Entregas Pendientes y Cierre con Nota de Crédito (<span class="font-mono">DTE-05</span>)
    </div>

    <div class="tech-sheet">
      <h4>Ficha Técnica del Procedimiento Operativo Estándar (SOP)</h4>
      <div class="tech-sheet-grid">
        <div class="tech-sheet-item"><strong>Sistema:</strong> ERP NyTEX Versión 4.0</div>
        <div class="tech-sheet-item"><strong>Módulos Integrados:</strong> [3] Inventario, [4] Compras, [9] CxP, [12] Contabilidad</div>
        <div class="tech-sheet-item"><strong>Flujos Cubiertos:</strong> OC-PO en 2 Pasos (Segregación) + Buzón DTE Compartido</div>
        <div class="tech-sheet-item"><strong>Cuenta Puente (DTE):</strong> <span class="font-mono">1104-09</span> Reclamos a Proveedores</div>
        <div class="tech-sheet-item"><strong>Valuación Inventario:</strong> Costo Promedio Ponderado (Art. 142-A C.T.)</div>
        <div class="tech-sheet-item"><strong>Documentos / Fecha:</strong> OC-PO, DTE-01/03/05/06 • Diciembre 2026</div>
      </div>
    </div>

    <div class="pillars-grid">
      <div class="pillar-card emerald">
        <div class="pillar-title">1. Segregación OC &amp; Kardex [3]</div>
        <div class="pillar-text">Ninguna OC-PO altera stock, CxP o Contabilidad sin conteo físico en <strong>[3] Bodega</strong>; solo entran unidades reales (CPP exacto).</div>
      </div>
      <div class="pillar-card indigo">
        <div class="pillar-title">2. Cuadre 1104-09 &amp; Buzón [4]↔[12]</div>
        <div class="pillar-text">Reclasifica faltantes DTE a <strong>1104-09</strong> sin tocar F-07, con bloqueo anti-duplicidad <strong>HTTP 409</strong> y cruce de OC.</div>
      </div>
      <div class="pillar-card rose">
        <div class="pillar-title">3. Candado de Pago CxP [9]</div>
        <div class="pillar-text">Provisiona OC solo por lo recibido; en DTE marca <strong>En Disputa / Faltante</strong> y retiene faltante con IVA hasta entrega o DTE-05.</div>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- ÍNDICE                                                                -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>Índice de Contenido</h1>
  <ul class="toc-list">
    <li>1. Introducción, Segregación de Funciones y Objetivo del Control 3-Way Match en NyTEX</li>
    <li>2. Mapa Visual del Flujo Completo: Circuito OC-PO en 2 Pasos, Circuito DTE y Estados</li>
    <li>3. Rutas de Acceso (3 Módulos Sincronizados) e Indicadores en Vivo de 'Bodega &amp; Kardex'</li>
    <li>4. Fase 1: Origen de la Recepción — Envío OC-PO desde [4] Compras y Buzón DTE Compartido ([4] ↔ [12])</li>
    <li>5. Fase 2: Conteo Físico y Registro de Faltante / Backorder en Bodega [3] (Paso a Paso)</li>
    <li>6. Fase 3: Acciones Automáticas del Sistema (Kardex [3], Contabilidad [12] / 1104-09 y CxP [9])</li>
    <li>7. Fase 4: Resolución de Faltantes — Entrega Pendiente, Nota de Crédito DTE-05 y Cierre Parcial de OC</li>
    <li>8. Caso Práctico Numérico Completo (Asientos Contables, Kardex y CxP al Centavo)</li>
    <li>9. Manejo de Otros Escenarios: Sobrantes, Devoluciones, Ajustes de Precio y Rechazo de OC</li>
    <li>10. Matriz de Responsabilidades (RACI), Bitácora de Auditoría y Políticas Obligatorias</li>
    <li>11. Preguntas Frecuentes y Resolución de Problemas Comunes</li>
  </ul>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 1                                                             -->
  <!-- ===================================================================== -->
  <h1>1. Introducción, Segregación de Funciones y Control 3-Way Match</h1>
  <p>
    En las operaciones diarias de abastecimiento convergen dos circuitos en el andén de <strong>[3] Inventario / Bodega</strong>:
    (1) <strong>Órdenes de Compra (<span class="font-mono">OC-PO</span>)</strong> emitidas en <strong>[4] Compras</strong> y enviadas a validación física antes de tocar existencias, CxP o contabilidad; y
    (2) <strong>Facturas Electrónicas (<span class="font-mono">DTE-03</span> / <span class="font-mono">DTE-01</span>)</strong> recibidas en el <strong>Buzón Fiscal DTE compartido ([4] Compras ↔ [12] Contabilidad)</strong>, donde al descargar el camión pueden faltar cajas o unidades.
  </p>
  <p>
    El motor de Recepción Física y <strong>3-Way Match</strong> de ERP NyTEX concilia automáticamente los documentos clave —<strong>Orden de Compra / Factura DTE</strong>,
    <strong>Recepción Física en Bodega [3]</strong> y <strong>Cuenta por Pagar [9]</strong>— garantizando control interno real sin trabajo manual repetitivo ni alteración del <strong>F-07</strong>.
  </p>

  <ul>
    <li><strong>Segregación OC-PO ([4] Compras → [3] Bodega):</strong> Al enviar una PO a bodega (<em>📤 Enviar a Bodega</em>), el sistema genera <strong>0</strong> impacto en stock, CxP o Contabilidad hasta que el almacenista cuente y confirme en <strong>[3] Inventario</strong>.</li>
    <li><strong>Exactitud de Inventario [3]:</strong> Ingresa exclusivamente lo recibido físicamente (convertido por factor de empaque) y actualiza el Costo Promedio Ponderado (CPP) según el <em>Art. 142-A del Código Tributario</em>.</li>
    <li><strong>Cuadre Contabilidad vs. Kardex [12]:</strong> En faltantes DTE reclasifica el costo neto faltante a la cuenta puente <span class="font-mono">1104-09</span>; en OC-PO contabiliza únicamente las unidades recibidas (con póliza complementaria al llegar el backorder).</li>
    <li><strong>Protección de Caja [9] y Anti-Duplicidad:</strong> Bloquea en <strong>CxP [9]</strong> el pago de faltantes DTE (con IVA) y blinda el Buzón DTE compartido con bloqueo <strong>HTTP 409</strong> (UUID/Número de Control/CxP/Pólizas) y Cuarentena ante cruce con OC ya facturada.</li>
  </ul>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 2                                                             -->
  <!-- ===================================================================== -->
  <h1>2. Mapa Visual del Flujo Completo y Estados de la Recepción</h1>

  <div class="flow-box">
    <div class="flow-stage phase1">
      <strong>CIRCUITO A — ORDEN DE COMPRA (OC-PO) EN 2 PASOS ([4] Compras → [3] Bodega):</strong><br>
      <strong>[4] Compras</strong> pulsa <em>📤 Enviar a Bodega (Validación Física)</em> → PO pasa a <span class="badge badge-amber">En Validación Bodega</span> y crea <span class="font-mono">REC-PO-…</span> (<strong>0 impacto previo</strong> en stock/CxP/Contabilidad).
      Al contar <strong>[3] Bodega</strong>: ingresa al Kardex, crea CxP [9] y Póliza [12] <strong>solo por lo recibido</strong>. Si faltan unidades queda en <span class="badge badge-rose">Recepción Parcial (Backorder)</span> → se resuelve con <em>📥 Recibir Faltante Pendiente</em> o <em>🚫 Cerrar Saldo Faltante OC</em>. Si Bodega omite/rechaza, la PO regresa a <strong>Aprobada</strong>.
    </div>
    <div class="flow-arrow">▼</div>
    <div class="flow-stage phase1">
      <strong>CIRCUITO B (FASE 1) — BUZÓN FISCAL DTE COMPARTIDO ([4] Compras ↔ [12] Contabilidad):</strong> Llega el JSON/PDF <span class="font-mono">DTE-03 / DTE-01</span> (con bloqueo anti-duplicidad <strong>HTTP 409</strong> y cruce de OC).
      Contabiliza el <strong>100% facturado</strong> (respetando el F-07), crea el pasivo en <strong>CxP [9]</strong> y encola <span class="font-mono">REC-DTE-…</span> como
      <span class="badge badge-amber">Pendiente Bodega</span>.
    </div>
    <div class="flow-arrow">▼</div>
    <div class="flow-stage phase2">
      <strong>FASE 2 — CONTEO FÍSICO EN BODEGA (Inventario [3] / Bodega &amp; Kardex):</strong> Bodega abre <em>Confirmar Bodega &amp; Kardex</em>,
      verifica SKU + Factor de Conversión y digita en <strong>Cant. Física Recibida</strong> el número real recibido (menor a lo pedido/facturado; incluso <span class="font-mono">0</span>).
    </div>
    <div class="flow-arrow">▼</div>
    <div class="flow-stage phase3">
      <strong>FASE 3 — MOTOR 3-WAY MATCH AUTOMÁTICO (DTE):</strong> Al confirmar con faltante, pasa a <span class="badge badge-rose">Parcial (Con Faltante)</span> y dispara:<br>
      <strong>(1) Kardex [3]:</strong> Entran solo unidades recibidas (CPP) &nbsp;|&nbsp;
      <strong>(2) Contabilidad [12]:</strong> Póliza <strong>DEBE 1104-09 / HABER 1105-xx</strong> por el faltante neto &nbsp;|&nbsp;
      <strong>(3) CxP [9]:</strong> Estado <span class="badge badge-rose">En Disputa / Faltante</span> + <span class="badge badge-rose">🔒 Retenido (con IVA)</span>.
    </div>
    <div class="flow-arrow">▼</div>
    <div class="flow-split">
      <div class="flow-branch opt-a">
        <strong>FASE 4 — CAMINO A: 📥 Recibir Faltante Pendiente</strong><br>
        El proveedor entrega después las unidades restantes (aplica a DTE y OC-PO).<br>
        • Ingresa al Kardex (<span class="font-mono">ENTRADA_FALTANTE_DTE / PO</span>)<br>
        • DTE: <strong>DEBE 1105-xx / HABER 1104-09</strong>; OC-PO: póliza + ajuste CxP complementarios<br>
        • Libera CxP [9] a <strong>Al Corriente</strong> → <span class="badge badge-emerald">✓ Aplicado a Kardex</span>
      </div>
      <div class="flow-branch opt-b">
        <strong>FASE 4 — CAMINO B: ↩️ Cerrar con NC DTE-05 / 🚫 Cerrar Saldo OC</strong><br>
        No llegarán más unidades.<br>
        • <strong>DTE:</strong> Vincula <span class="font-mono">DTE-05</span>, salda <span class="font-mono">1104-09</span> ($0.00), rebaja CxP y NO toca Kardex<br>
        • <strong>OC-PO:</strong> Pulsa <em>🚫 Cerrar Saldo Faltante OC</em> (<span class="font-mono">CIERRE_PARCIAL_OC</span>); deja Kardex, CxP y Contabilidad exactos por lo recibido
      </div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Estado de Recepción</th>
        <th style="width: 48%;">Significado Operativo y Contable</th>
        <th style="width: 30%;">Acción Permitida / Siguiente</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="badge badge-amber">Pendiente Bodega</span></td>
        <td>OC-PO enviada desde [4] Compras (0 impacto previo en stock/CxP/contab.) o DTE contabilizado al 100% en [12] y CxP [9]. En espera de conteo físico.</td>
        <td><strong>Confirmar Bodega &amp; Kardex</strong> (u <em>Omitir / Rechazar</em>).</td>
      </tr>
      <tr>
        <td><span class="badge badge-rose">Parcial (Con Faltante)</span></td>
        <td>Conteo menor a lo pedido/facturado. En OC-PO: Kardex/CxP/Póliza solo por lo recibido (backorder). En DTE: faltante en <span class="font-mono">1104-09</span> y CxP retenida.</td>
        <td><strong>Recibir Faltante Pendiente</strong>, <strong>Cerrar con DTE-05</strong> (DTE) o <strong>Cerrar Saldo Faltante OC</strong> (OC-PO).</td>
      </tr>
      <tr>
        <td><span class="badge badge-emerald">✓ Aplicado a Kardex</span></td>
        <td>Ciclo 100% conciliado: Kardex [3] (CPP), Inventario contable [12], cuenta <span class="font-mono">1104-09</span> ($0.00) y CxP [9] liberada.</td>
        <td>Cerrado (consulta en Kardex y Libro Diario).</td>
      </tr>
      <tr>
        <td><span class="badge badge-slate">Omitido / Rechazado</span></td>
        <td>Servicio no inventariable, <span class="font-mono">DTE-05</span> usada en cierre de faltante, o recepción OC-PO rechazada (devuelve la PO a <em>Aprobada</em> en [4] Compras).</td>
        <td>Sin acción pendiente (o reenviar PO desde [4]).</td>
      </tr>
    </tbody>
  </table>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 3                                                             -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>3. Rutas de Acceso (3 Módulos) e Indicadores de 'Bodega &amp; Kardex'</h1>
  <p>La bandeja de recepciones (OC-PO y DTE) y el Buzón DTE están disponibles desde tres módulos completamente sincronizados en tiempo real:</p>
  <ul>
    <li><strong>Desde Inventario &amp; Control de Stock [3] (Bodega):</strong> <strong>Banner de alerta ámbar</strong> en la parte superior cuando existen recepciones pendientes y botón superior <strong>📦 RECEPCIONES BODEGA (OC &amp; DTE)</strong> (su contador suma <em>Pendientes de Bodega</em> + <em>Parciales con Faltante</em>).</li>
    <li><strong>Desde Compras &amp; Abastecimiento [4]:</strong> Pestaña <em>📥 Buzón DTE Correo (Proveedores)</em> → sub-pestaña <strong>📦 Bodega &amp; Kardex</strong>, y desde <em>🛒 Órdenes de Compra (PO)</em> con <em>📤 Enviar a Bodega (Validación Física)</em> y el enlace <em>📦 En Bodega [3]</em>.</li>
    <li><strong>Desde Contabilidad Central [12]:</strong> Pestaña <em>Buzón Fiscal DTE</em> → sub-pestaña <strong>📦 Bodega &amp; Kardex</strong> (o clic directo en <span class="badge badge-amber">📦 Confirmar Bodega</span> / <span class="badge badge-rose">⚠️ Faltante Bodega</span> en la fila del documento).</li>
  </ul>

  <table>
    <thead>
      <tr>
        <th style="width: 28%;">Indicador KPI en Encabezado</th>
        <th style="width: 44%;">Información Mostrada en Tiempo Real</th>
        <th style="width: 28%;">Uso Práctico</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Pendientes de Bodega</strong></td>
        <td>Número de Órdenes de Compra (OC-PO) y facturas DTE esperando conteo físico y confirmación.</td>
        <td>Cola de trabajo diaria de recepción en andén.</td>
      </tr>
      <tr>
        <td><strong>⚠️ Con Faltante / Reclamo</strong></td>
        <td>Recepciones en estado <em>Parcial (Con Faltante)</em> (backorders de OC-PO y monto neto DTE acumulado en <span class="font-mono">1104-09</span>).</td>
        <td>Tarjeta clicable: filtra al instante todos los reclamos y backorders abiertos.</td>
      </tr>
      <tr>
        <td><strong>Aplicados a Kardex</strong></td>
        <td>Recepciones cerradas al 100% con Costo Promedio Ponderado actualizado.</td>
        <td>Control de productividad y cierre diario.</td>
      </tr>
      <tr>
        <td><strong>Homologaciones Aprendidas</strong></td>
        <td>Equivalencias memorizadas (<em>NIT + Código Proveedor → SKU Interno + Factor</em>).</td>
        <td>Pre-llena automáticamente futuras compras del mismo proveedor.</td>
      </tr>
      <tr>
        <td><strong>Unidades Movidas (Kardex)</strong></td>
        <td>Total acumulado de unidades internas convertidas por empaque.</td>
        <td>Control volumétrico del inventario ingresado.</td>
      </tr>
    </tbody>
  </table>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 4 y 5                                                         -->
  <!-- ===================================================================== -->
  <h1>4. Fase 1: Envío OC-PO desde [4] Compras y Buzón DTE Compartido ([4] ↔ [12])</h1>
  <p>
    Las recepciones llegan a la bandeja de <strong>[3] Inventario / Bodega</strong> por dos canales oficiales controlados:
  </p>
  <div class="step-card">
    <div class="step-num">A</div>
    <div class="step-body">
      <strong class="step-title">Desde [4] Compras — Envío de Orden de Compra (OC-PO) en 2 Pasos</strong>
      Al pulsar <strong>📤 Enviar a Bodega (Validación Física)</strong> sobre una PO <em>Aprobada</em> (con plazo Crédito/Contado precargado de <strong>[6] Business Partners</strong> y editable por OC), se crea <span class="font-mono">REC-PO-YYYY-XXX</span> en estado <span class="badge badge-amber">Pendiente Bodega</span> con <strong>CERO impacto previo</strong> en stock, CxP [9] ni Contabilidad [12]. Al abrir <strong>📦 Validar en Bodega [3] ➔</strong>, la tarjeta queda resaltada arriba (<em>PASO 1 DE 2</em>) sin abrir el modal de golpe.
    </div>
  </div>
  <div class="step-card">
    <div class="step-num">B</div>
    <div class="step-body">
      <strong class="step-title">Desde Buzón DTE Compartido ([4] Compras ↔ [12] Contabilidad) — Zero-Touch + Anti-Duplicidad</strong>
      Al sincronizar correo IMAP (con <strong>notificación flotante toast</strong> en ambos módulos) o subir múltiples archivos <span class="font-mono">.json/.pdf</span>, el servidor aplica bloqueo anti-duplicidad <strong>HTTP 409</strong> (UUID, Número de Control, CxP, Pólizas y Cuarentena si referencia una OC ya facturada), registra origen (<span class="font-mono">📍 Compras [4]</span> / <span class="font-mono">📍 Contabilidad [12]</span>), contabiliza el 100% fiscal para <strong>F-07</strong>, crea el pasivo en <strong>CxP [9]</strong> y encola <span class="font-mono">REC-DTE-XXXXXX</span> en <span class="badge badge-amber">Pendiente Bodega</span>.
    </div>
  </div>

  <div class="page-break"></div>
  <h1>5. Fase 2: Conteo Físico y Registro de Faltante en Bodega (Paso a Paso)</h1>
  <p>Cuando la descarga física en bodega llega al andén (completa o con menos unidades de las pedidas/facturadas), siga exactamente estos 6 pasos:</p>

  <div class="step-card">
    <div class="step-num">1</div>
    <div class="step-body">
      <strong class="step-title">Ubicar y Abrir la Recepción Pendiente (PASO 1 DE 2 → PASO 2 DE 2)</strong>
      En el filtro <span class="badge badge-amber">Pendiente Bodega</span> (use el filtro de origen <em>Todos | 🛒 Órdenes OC-PO | 📧 Facturas DTE</em>; las OC-PO aparecen priorizadas arriba), localice la tarjeta del proveedor y pulse <strong>📦 Validar Conteo Físico OC</strong> (OC-PO) o <strong>📦 Confirmar Bodega &amp; Kardex</strong> (DTE).
    </div>
  </div>
  <div class="step-card">
    <div class="step-num">2</div>
    <div class="step-body">
      <strong class="step-title">Registrar Responsable, Almacén y Observaciones</strong>
      Verifique <em>Responsable de Bodega</em> y <em>Almacén / Bodega Destino</em>. En <em>Observaciones de Conteo Físico</em> documente el hallazgo (ej.: <em>"Faltaron 2 fardos en descarga; transportista firmó constancia"</em>).
    </div>
  </div>
  <div class="step-card">
    <div class="step-num">3</div>
    <div class="step-body">
      <strong class="step-title">Homologar SKU Interno y Factor de Conversión</strong>
      Vincule cada línea a su SKU interno (<em>🔗 Vincular a SKU Existente</em> con buscador predictivo letra a letra o <em>➕ Crear SKU Nuevo en Catálogo</em>) y confirme el <strong>Factor Conversión</strong> (ej. 1 fardo F-4 = 4 unidades internas). Deje activa la casilla <em>💾 Recordar homologación y factor</em> para futuras compras.
    </div>
  </div>
  <div class="step-card">
    <div class="step-num">4</div>
    <div class="step-body">
      <strong class="step-title">Digitar la Cantidad Físicamente Recibida</strong>
      En el campo <strong>Cant. Física Recibida</strong> (expresado en la unidad de empaque facturada), ingrese exactamente lo que sí llegó. Ejemplo: si facturaron <span class="font-mono">10</span> fardos y llegaron <span class="font-mono">8</span>, digite <span class="font-mono">8</span>. Si de una línea no llegó nada, digite <span class="font-mono">0</span>.
    </div>
  </div>
  <div class="step-card">
    <div class="step-num">5</div>
    <div class="step-body">
      <strong class="step-title">Validar Simulación en Vivo y Marcar la Casilla Obligatoria de Conteo Físico</strong>
      Revise en el panel negro <em>📊 Impacto en Kardex (CPP)</em> las unidades que entrarán, el nuevo CPP y el aviso ámbar de faltante (si aplica). Luego marque obligatoriamente la casilla inferior <strong>☑ Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]</strong> (el botón de confirmación permanece deshabilitado hasta marcarla).
    </div>
  </div>
  <div class="step-card">
    <div class="step-num">6</div>
    <div class="step-body">
      <strong class="step-title">Confirmar y Verificar el Comprobante Post-Confirmación</strong>
      Pulse <strong>✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad</strong> (OC-PO) o <strong>✅ Confirmar Recepción y Actualizar Kardex</strong> (DTE). La bandeja cambiará automáticamente a <em>Aplicado a Kardex</em> (o <em>Parcial</em>) desplegando un <strong>comprobante verde con folios y acceso directo 💳 Ir a CxP [9]</strong>, sin saltar a otros DTEs pendientes.
    </div>
  </div>

  <div class="callout callout-danger">
    <div class="callout-title">⚠️ Regla Crítica: No marque "Omitir esta línea" para un faltante total</div>
    La casilla <em>"Omitir esta línea (no inventariable / flete / servicio)"</em> es exclusiva para conceptos que <strong>no</strong> son mercadería.
    Si un artículo facturado llegó en cero unidades, mantenga la línea activa, homologue su SKU y escriba <strong>0</strong> en <em>Cant. Física Recibida</em> para que el motor 3-Way Match reclasifique el 100% de esa línea a <span class="font-mono">1104-09</span> y retenga el pago en CxP [9].
  </div>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 6                                                             -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>6. Fase 3: Acciones Automáticas del Sistema (Kardex [3], Contabilidad [12] y CxP [9])</h1>
  <p>Al confirmar en Bodega [3] (completa o con faltante), ERP NyTEX ejecuta controles atómicos diferenciados según el origen:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 22%;">Módulo / Área</th>
        <th style="width: 45%;">Proceso Automático Ejecutado</th>
        <th style="width: 33%;">Resultado de Control</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Inventario &amp; Kardex [3]</strong></td>
        <td>Crea movimientos <span class="font-mono">ENTRADA_PO</span> o <span class="font-mono">ENTRADA_DTE</span> solo por <span class="font-mono">Recibido × Factor</span> y calcula el nuevo CPP sobre el costo neto proporcional. (Líneas en 0 no crean movimiento de stock).</td>
        <td>Stock real al 100%, sin unidades fantasma y CPP exacto (Art. 142-A C.T.).</td>
      </tr>
      <tr>
        <td><strong>Bandeja Bodega &amp; Kardex</strong></td>
        <td>Cambia el estado a <span class="badge badge-emerald">Aplicado a Kardex</span> o <span class="badge badge-rose">Parcial (Con Faltante)</span> (actualizando la PO en <strong>[4] Compras</strong>) y muestra el comprobante post-confirmación con botón directo a CxP [9].</td>
        <td>Alerta sincronizada en [3] Inventario, [4] Compras y [12] Contabilidad sin saltar a otros DTEs.</td>
      </tr>
      <tr>
        <td><strong>Contabilidad Central [12]</strong></td>
        <td><strong>OC-PO:</strong> Emite <strong>Póliza de Provisión (Diario)</strong> contra la subcuenta auxiliar del proveedor (<span class="font-mono">2101-01-XX</span>) <strong>solo por lo recibido</strong>, tanto en Crédito como en Contado (Bodega nunca toca bancos).<br><strong>DTE:</strong> Asegura <span class="font-mono">1104-09</span> y emite <strong>DEBE</strong> <span class="font-mono">1104-09</span> / <strong>HABER</strong> Inventario (<span class="font-mono">1105-xx</span>).</td>
        <td>Cuadra Contabilidad === Kardex [3] al centavo y mantiene Tesorería [10] 100% conciliada.</td>
      </tr>
      <tr>
        <td><strong>Cuentas por Pagar [9] &amp; Tesorería [10]</strong></td>
        <td><strong>OC-PO:</strong> Provisiona SIEMPRE con saldo pendiente real por lo recibido (<em>Al Corriente</em> en Crédito o <em>Por Vencer / Contado Pago Inmediato</em> en Contado); solo al pulsar <strong>💳 Programar Pago</strong> se descuenta el banco en Tesorería [10] y se asienta Póliza de Egreso cancelando <span class="font-mono">2101-01-XX</span>.<br><strong>DTE:</strong> Marca <span class="badge badge-rose">En Disputa / Faltante</span> y retiene <span class="font-mono">Faltante Neto × (Total/Subtotal)</span>.</td>
        <td>Segregación financiera total: Bodega jamás auto-liquida pagos ni afecta cuentas bancarias.</td>
      </tr>
    </tbody>
  </table>

  <div class="callout callout-info">
    <div class="callout-title">🛡️ Protección de Pagos en CxP [9] (Pago Parcial Seguro)</div>
    Si Tesorería necesita pagar al proveedor únicamente la mercadería que <strong>sí llegó</strong> antes de resolver el faltante, al abrir el modal de pago en <strong>CxP [9]</strong> el sistema pre-llena automáticamente el <strong>Máximo liberable sin pagar faltante</strong> (<span class="font-mono">Saldo actual − Monto Retenido</span>). Cualquier intento de pagar un monto superior será bloqueado automáticamente por el servidor mientras exista la disputa.
  </div>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 7                                                             -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>7. Fase 4: Resolución de Faltantes — Caminos Oficiales (DTE y OC-PO)</h1>
  <p>
    Una vez que [4] Compras / [3] Bodega recibe respuesta del proveedor, ingrese al filtro <span class="badge badge-rose">Parcial (Con Faltante)</span>
    y elija la opción que corresponda al tipo de documento y acuerdo:
  </p>

  <h2>7.1 Camino A (DTE y OC-PO): El proveedor entrega las unidades faltantes (📥 Recibir Faltante Pendiente)</h2>
  <p>Aplique este camino cuando el proveedor envía posteriormente las unidades restantes (con Nota de Remisión o guía de despacho, sin emitir Nota de Crédito).</p>

  <div class="step-card">
    <div class="step-num emerald">1</div>
    <div class="step-body">
      <strong class="step-title">Pulsar "📥 Recibir Faltante Pendiente"</strong>
      En la tarjeta de la recepción parcial, haga clic en el botón verde <strong>📥 Recibir Faltante Pendiente</strong>. Se desplegará la tabla exclusiva de líneas con saldo pendiente.
    </div>
  </div>
  <div class="step-card">
    <div class="step-num emerald">2</div>
    <div class="step-body">
      <strong class="step-title">Confirmar "Recibir Ahora" (Total o Entrega Parcial)</strong>
      Verifique la cantidad que acaba de llegar físicamente en la columna <strong>Recibir Ahora</strong>. Si solo entregó una parte del faltante, digite lo recibido hoy (el sistema admite múltiples entregas complementarias).
    </div>
  </div>
  <div class="step-card">
    <div class="step-num emerald">3</div>
    <div class="step-body">
      <strong class="step-title">Documentar y Ejecutar el Cierre</strong>
      Indique <em>Responsable</em> y <em>Nota / Referencia de Cierre</em> (ej. Nota de Remisión #450) y confirme el ingreso complementario al Kardex [3].
    </div>
  </div>
  <ul>
    <li><strong>Kardex [3]:</strong> Crea movimiento <span class="font-mono">ENTRADA_FALTANTE_DTE</span> o <span class="font-mono">ENTRADA_PO_COMPLEMENTARIA</span> y actualiza el CPP.</li>
    <li><strong>Contabilidad [12]:</strong> En DTE emite reversión <strong>DEBE</strong> Inventario (<span class="font-mono">1105-xx</span>) / <strong>HABER</strong> <span class="font-mono">1104-09</span>; en OC-PO emite póliza complementaria por el monto adicional recibido.</li>
    <li><strong>Cierre y Liberación CxP [9] / [4] Compras:</strong> En DTE salda <span class="font-mono">1104-09</span> a <strong>$0.00</strong> y libera CxP a <strong>Al Corriente</strong>; en OC-PO actualiza incrementalmente la factura CxP (sin duplicarla) y al completar el 100% marca la PO como <em>Recibida en Almacén</em> → <span class="badge badge-emerald">✓ Aplicado a Kardex</span>.</li>
  </ul>

  <div class="page-break"></div>
  <h2>7.2 Camino B (Facturas DTE): El proveedor emite Nota de Crédito DTE-05 (↩️ Cerrar con Nota de Crédito DTE-05)</h2>
  <p>Aplique este camino en recepciones DTE cuando el proveedor confirma que no enviará las unidades faltantes y emite una Nota de Crédito electrónica (<span class="font-mono">DTE-05</span>).</p>

  <div class="callout callout-warning">
    <div class="callout-title">💡 Buena Práctica Fiscal Recomendada</div>
    Espere preferiblemente a que el JSON oficial de la <span class="font-mono">DTE-05</span> entre y se contabilice en el <strong>Buzón Fiscal DTE</strong> antes de ejecutar este cierre. Así la disminución del IVA Crédito Fiscal 13% quedará registrada para el <strong>F-07</strong> y podrá seleccionar la NC directamente desde el listado desplegable.
  </div>

  <div class="step-card">
    <div class="step-num rose">1</div>
    <div class="step-body">
      <strong class="step-title">Pulsar "↩️ Cerrar con Nota de Crédito DTE-05"</strong>
      En la recepción DTE en estado <span class="badge badge-rose">Parcial (Con Faltante)</span>, haga clic en el botón rojo <strong>↩️ Cerrar con Nota de Crédito DTE-05</strong>.
    </div>
  </div>
  <div class="step-card">
    <div class="step-num rose">2</div>
    <div class="step-body">
      <strong class="step-title">Seleccionar DTE-05 del Buzón (Recomendado) o Folio Manual</strong>
      <strong>Opción 1 (Recomendada):</strong> Elija la <span class="font-mono">DTE-05</span> del proveedor en el desplegable superior.<br>
      <strong>Opción 2 (Manual / Contingencia):</strong> Si la NC aún no ingresa al Buzón, deje el selector vacío y digite el <em>Folio Nota de Crédito (DTE-05)</em> y (opcionalmente) el <em>Monto Total NC con IVA</em>.
    </div>
  </div>
  <div class="step-card">
    <div class="step-num rose">3</div>
    <div class="step-body">
      <strong class="step-title">Confirmar Cierre sin Afectar Kardex</strong>
      Pulse <strong>✅ Cerrar Faltante con NC y Liberar CxP</strong>.
    </div>
  </div>
  <ul>
    <li><strong>Kardex [3] intacto:</strong> <strong>NO</strong> rebaja unidades del stock físico (esas unidades nunca entraron; evita doble deducción).</li>
    <li><strong>Bloqueo automático de la DTE-05 en Bodega (Opción 1):</strong> Marca automáticamente la recepción de bodega de la <span class="font-mono">DTE-05</span> como <span class="badge badge-slate">Omitido</span> y liquida su registro CxP auxiliar.</li>
    <li><strong>Póliza Contable [12]:</strong> Con DTE-05 del Buzón genera <strong>DEBE</strong> Inventario (<span class="font-mono">1105-xx</span>) / <strong>HABER</strong> <span class="font-mono">1104-09</span> (neutralizando el abono a inventario hecho por la NC y saldando <span class="font-mono">1104-09</span> a $0.00). Con folio manual genera <strong>DEBE</strong> CxP Proveedor (<span class="font-mono">2101-xx</span>) / <strong>HABER</strong> <span class="font-mono">1104-09</span>.</li>
    <li><strong>Rebaja y Liberación en CxP [9]:</strong> Descuenta el monto bruto (con IVA) del saldo de la factura original (registrando el movimiento en el historial de pagos), marca la disputa como <strong>Resuelta</strong> ($0.00 retenido) y libera el estado a <strong>Al Corriente</strong> o <strong>Pagada</strong>.</li>
  </ul>

  <h2>7.3 Camino C (Exclusivo OC-PO): Cierre Definitivo de Backorder (🚫 Cerrar Saldo Faltante OC)</h2>
  <p>
    En una Orden de Compra (<span class="font-mono">OC-PO</span>) en estado <em>Recepción Parcial (Backorder)</em>, si el proveedor confirma que no enviará el saldo remanente, pulse <strong>🚫 Cerrar Saldo Faltante OC</strong> (<span class="font-mono">CIERRE_PARCIAL_OC</span>).
    Como la OC-PO solo contabilizó y provisionó lo físicamente recibido en <strong>[3] Bodega</strong>, el cierre concluye el backorder sin generar reversas ni tocar <span class="font-mono">1104-09</span>, marcando la recepción como <span class="badge badge-emerald">✓ Aplicado a Kardex</span> y cerrando la PO en <strong>[4] Compras</strong>.
  </p>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 8: CASO PRÁCTICO NUMÉRICO                                     -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>8. Caso Práctico Numérico Completo (Cuadre al Centavo)</h1>
  <p>
    <strong>Datos de la Compra (DTE):</strong> Factura <span class="font-mono">DTE-03</span> a crédito (30 días) por <strong>10 fardos</strong>
    (empaque <span class="font-mono">F-4</span> = factor <strong>×4</strong> → 40 unidades internas) a <strong>$100.00 neto/fardo</strong>.
    Subtotal: <strong>$1,000.00</strong> + IVA 13%: <strong>$130.00</strong> = Total Factura: <strong>$1,130.00</strong>.<br>
    <strong>Conteo Físico en Bodega [3]:</strong> Solo llegan <strong>8 fardos</strong> (faltan <strong>2 fardos</strong> = 8 unidades = <strong>$200.00 neto</strong> / <strong>$226.00 con IVA</strong>).
  </p>

  <h2>8.1 Ingreso DTE-03 y Confirmación Parcial en Bodega [3] (8 de 10 fardos)</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 21%;">Etapa / Evento</th>
        <th style="width: 32%;">Cuentas Contables</th>
        <th class="text-right" style="width: 11%;">DEBE ($)</th>
        <th class="text-right" style="width: 11%;">HABER ($)</th>
        <th style="width: 25%;">Estado en Kardex y CxP</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. Llega DTE-03</strong><br>(Buzón [4]↔[12])</td>
        <td class="font-mono">1105-01 Inventario Mercadería<br>1108-01 IVA Crédito Fiscal 13%<br>2101-01 Proveedores (CxP)</td>
        <td class="font-mono text-right">1,000.00<br>130.00<br>0.00</td>
        <td class="font-mono text-right">0.00<br>0.00<br>1,130.00</td>
        <td>CxP [9]: <strong>$1,130.00</strong><br>F-07 IVA: <strong>+$130.00</strong><br>Bodega [3]: <span class="badge badge-amber">Pendiente</span></td>
      </tr>
      <tr>
        <td><strong>2. Bodega [3] confirma 8 fardos</strong><br>(×4 = +32 uds)</td>
        <td class="font-mono">1104-09 Reclamos Proveedores<br>1105-01 Inventario Mercadería</td>
        <td class="font-mono text-right">200.00<br>0.00</td>
        <td class="font-mono text-right">0.00<br>200.00</td>
        <td>Kardex [3]: <strong>+32 uds ($800.00 @ $25.00)</strong><br>CxP: <span class="badge badge-rose">En Disputa</span><br>🔒 Retenido: <strong>$226.00</strong><br>Máx. pagable: <strong>$904.00</strong></td>
      </tr>
      <tr class="total-row">
        <td colspan="2">CUADRE INTERMEDIO: Inventario 1105-01 = $800.00 &nbsp;|&nbsp; Kardex [3] = $800.00 &nbsp;|&nbsp; 1104-09 = $200.00</td>
        <td class="text-right">—</td>
        <td class="text-right">—</td>
        <td>Diferencia Contab. vs. Kardex: <strong>$0.00</strong></td>
      </tr>
    </tbody>
  </table>

  <h2>8.2 Comparativa de Cierre: Camino A (Entrega Pendiente) vs. Camino B (DTE-05)</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 21%;">Opción de Cierre</th>
        <th style="width: 33%;">Póliza(s) Automática(s)</th>
        <th class="text-right" style="width: 10%;">DEBE ($)</th>
        <th class="text-right" style="width: 10%;">HABER ($)</th>
        <th style="width: 26%;">Saldos Finales Auditables</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>CAMINO A</strong><br>Entrega Pendiente<br>(+2 fardos = +8 uds)</td>
        <td class="font-mono"><strong>Póliza Reversión Bodega:</strong><br>1105-01 Inventario Mercadería<br>1104-09 Reclamos Proveedores</td>
        <td class="font-mono text-right"><br>200.00<br>0.00</td>
        <td class="font-mono text-right"><br>0.00<br>200.00</td>
        <td>• Kardex [3]: <strong>40 uds ($1,000.00)</strong><br>• 1105-01: <strong>$1,000.00</strong><br>• 1104-09: <strong>$0.00</strong><br>• IVA F-07: <strong>$130.00</strong><br>• CxP a pagar: <strong>$1,130.00</strong></td>
      </tr>
      <tr>
        <td><strong>CAMINO B</strong><br>Nota de Crédito <span class="font-mono">DTE-05</span><br>($200 neto + $26 IVA = $226)</td>
        <td class="font-mono"><strong>a) Al entrar DTE-05 al Buzón:</strong><br>2101-01 Proveedores (CxP)<br>1105-01 Inventario Mercadería<br>1108-01 IVA Crédito Fiscal 13%<br><br><strong>b) Al cerrar faltante con NC:</strong><br>1105-01 Inventario Mercadería<br>1104-09 Reclamos Proveedores</td>
        <td class="font-mono text-right"><br>226.00<br>0.00<br>0.00<br><br><br>200.00<br>0.00</td>
        <td class="font-mono text-right"><br>0.00<br>200.00<br>26.00<br><br><br>0.00<br>200.00</td>
        <td>• Kardex [3]: <strong>32 uds ($800.00)</strong><br>• 1105-01: <strong>$800.00</strong><br>• 1104-09: <strong>$0.00</strong><br>• IVA F-07: <strong>$104.00</strong><br>• CxP a pagar: <strong>$904.00</strong></td>
      </tr>
    </tbody>
  </table>

  <div class="callout callout-success">
    <div class="callout-title">✅ Verificación Matemática de Cierre</div>
    En ambos escenarios la cuenta puente <span class="font-mono">1104-09</span> regresa exactamente a <strong>$0.00</strong>,
    el valor contable de <span class="font-mono">1105-01</span> coincide al centavo con el <strong>Kardex [3]</strong>,
    el <strong>IVA F-07</strong> refleja el 13% exacto de la mercadería efectivamente conservada y <strong>CxP [9]</strong> libera el monto exacto que corresponde pagar al proveedor.
  </div>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 9                                                             -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>9. Otros Escenarios: Sobrantes, Devoluciones, Ajustes y Rechazo de OC</h1>
  <table>
    <thead>
      <tr>
        <th style="width: 24%;">Escenario</th>
        <th style="width: 46%;">Procedimiento Oficial en ERP NyTEX</th>
        <th style="width: 30%;">Impacto en Kardex y Contabilidad</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. Faltante Físico</strong><br>(Recibido &lt; Pedido / Facturado)</td>
        <td>Digitar la cantidad real recibida (incluso <span class="font-mono">0</span>) en <em>Confirmar Bodega &amp; Kardex</em>. Luego cerrar con <em>Recibir Faltante Pendiente</em>, <em>DTE-05</em> (DTE) o <em>Cerrar Saldo Faltante OC</em> (OC-PO).</td>
        <td>En DTE dispara <span class="font-mono">1104-09</span> + retención CxP [9]; en OC-PO solo contabiliza lo recibido.</td>
      </tr>
      <tr>
        <td><strong>2. Sobrante Físico</strong><br>(Recibido &gt; Facturado)</td>
        <td><strong>NO digitar una cantidad mayor a la facturada</strong> en la misma recepción.<br>• Si devuelve el exceso: confirmar solo lo facturado y anotar en observaciones.<br>• Si conserva el exceso: confirmar lo facturado y solicitar <strong>DTE-06</strong> o factura complementaria, aplicándola como <em>📥 Ingreso Adicional de Unidades</em>.</td>
        <td>Evita descuadre entre costo del Kardex [3] y póliza fiscal; documenta formalmente el ingreso adicional.</td>
      </tr>
      <tr>
        <td><strong>3. Devolución Física Posterior</strong><br>(Ya recibido al 100%)</td>
        <td>Cuando llegue la <span class="font-mono">DTE-05</span> al Buzón, abrir su recepción en Bodega [3] y elegir <strong>↩️ Devolución Física de Mercadería</strong>.</td>
        <td>Rebaja existencias en Kardex [3] (<span class="font-mono">SALIDA_NC_DTE</span>; valida stock disponible) y recalcula CPP.</td>
      </tr>
      <tr>
        <td><strong>4. Descuento / Recargo Solo en Precio</strong></td>
        <td>Al recibir <span class="font-mono">DTE-05</span> (descuento) o <span class="font-mono">DTE-06</span> (recargo), elegir <strong>💲 Solo Descuento / Ajuste de Precio (Sin mover unidades)</strong>.</td>
        <td>Stock intacto (<span class="font-mono">±0 uds</span>); únicamente ajusta el Costo Promedio Ponderado.</td>
      </tr>
      <tr>
        <td><strong>5. Servicios / Fletes No Inventariables</strong></td>
        <td>Usar botón <strong>Omitir</strong> a nivel documento, o casilla <strong>Omitir esta línea</strong> si es un flete/servicio dentro de una compra de mercadería.</td>
        <td>Excluido del Kardex [3] sin afectar su póliza contable.</td>
      </tr>
      <tr>
        <td><strong>6. Rechazo / Omisión de OC-PO en Bodega [3]</strong></td>
        <td>Si la mercadería de una OC enviada desde [4] Compras llega dañada o errónea, pulsar <strong>Omitir / Rechazar</strong> en la recepción <span class="font-mono">REC-PO</span> pendiente.</td>
        <td>Devuelve la PO a estado <strong>Aprobada</strong> en [4] Compras con 0 impacto en Kardex, CxP y Contabilidad.</td>
      </tr>
      <tr>
        <td><strong>7. Cruce DTE vs. OC-PO ya Recibida</strong></td>
        <td>Si un DTE entrante al Buzón Compartido ([4]↔[12]) referencia una PO ya facturada en Bodega [3], entra automáticamente a <strong>Cuarentena</strong>.</td>
        <td>Evita doble registro en Kardex, CxP [9] y Contabilidad [12]; exige revisión humana.</td>
      </tr>
    </tbody>
  </table>

  <!-- ===================================================================== -->
  <!-- SECCIÓN 10 y 11                                                       -->
  <!-- ===================================================================== -->
  <div class="page-break"></div>
  <h1>10. Matriz de Responsabilidades, Auditoría y Políticas Obligatorias</h1>

  <table>
    <thead>
      <tr>
        <th style="width: 21%;">Rol / Departamento</th>
        <th style="width: 29%;">Responsabilidad</th>
        <th style="width: 28%;">Acción en ERP NyTEX</th>
        <th style="width: 22%;">Control Garantizado</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Compras / Abastecimiento [4]</strong></td>
        <td>Emitir OC-PO, despachar a Bodega [3], operar Buzón DTE Compartido y gestionar reclamos/backorders.</td>
        <td><em>📤 Enviar a Bodega</em>, sincronizar Buzón DTE y dar seguimiento a <span class="badge badge-rose">Parcial (Con Faltante)</span>.</td>
        <td>Segregación real y cierre oportuno de reclamos/backorders.</td>
      </tr>
      <tr>
        <td><strong>Jefe de Bodega / Almacén [3]</strong></td>
        <td>Realizar conteo físico real (OC-PO y DTE), homologar SKUs/factores y confirmar entregas pendientes.</td>
        <td><em>Confirmar Bodega &amp; Kardex</em>, <em>Recibir Faltante Pendiente</em> o <em>Cerrar Saldo OC</em>.</td>
        <td>Existencias reales y CPP exacto (Art. 142-A).</td>
      </tr>
      <tr>
        <td><strong>Contabilidad / Buzón Fiscal [12]</strong></td>
        <td>Monitorear Buzón DTE Compartido (DTE-03/05/06), revisar Cuarentena y conciliar cuenta puente <span class="font-mono">1104-09</span>.</td>
        <td>Sincronizar Buzón DTE, auditar bloqueos HTTP 409 y conciliar <span class="font-mono">1104-09</span> al fin de mes.</td>
        <td>Integridad F-07, cero duplicidad y cuadre Mayor vs. Kardex [3].</td>
      </tr>
      <tr>
        <td><strong>CxP / Tesorería [9/10]</strong></td>
        <td>Respetar las retenciones activas y programar pagos sobre saldos liberados.</td>
        <td>Revisar filtro <em>En Disputa / Faltante</em> y respetar el máximo liberable.</td>
        <td>Cero pagos por mercadería faltante.</td>
      </tr>
    </tbody>
  </table>

  <h2>10.1 Eventos de la Bitácora Inmutable de Auditoría</h2>
  <ul>
    <li><span class="font-mono">PO_ENVIADA_BODEGA</span> <strong>(INFO):</strong> Despacho de OC-PO desde [4] Compras a validación física en [3] Bodega (0 impacto previo en stock/finanzas).</li>
    <li><span class="font-mono">AUTO_DTE_CONTABILIZADO</span> <strong>(INFO):</strong> Contabilización inicial del DTE en Buzón Compartido (con origen <span class="font-mono">📍 Compras [4]</span> / <span class="font-mono">📍 Contabilidad [12]</span>), póliza, CxP y encolado en Bodega [3].</li>
    <li><span class="font-mono">DTE_DUPLICADO_BLOQUEADO</span> <strong>(WARNING):</strong> Bloqueo HTTP 409 ante intento de duplicar UUID o Número de Control en Buzón, CxP o Contabilidad.</li>
    <li><span class="font-mono">KARDEX_DTE_CONFIRMADO / PO_RECEPCION_CONFIRMADA</span> <strong>(INFO):</strong> Recepción confirmada en Bodega [3] (Kardex CPP, CxP y Póliza) y aprendizaje de homologaciones.</li>
    <li><span class="font-mono">KARDEX_DTE_PARCIAL_FALTANTE</span> <strong>(WARNING):</strong> Registro de faltante, póliza <span class="font-mono">1104-09</span> (en DTE) y bloqueo en CxP [9].</li>
    <li><span class="font-mono">KARDEX_FALTANTE_RECIBIDO</span> <strong>(INFO):</strong> Recepción complementaria de faltante/backorder y póliza de reversión <span class="font-mono">1104-09</span> o complementaria OC-PO.</li>
    <li><span class="font-mono">KARDEX_FALTANTE_CERRADO_NC / PO_CIERRE_PARCIAL</span> <strong>(INFO):</strong> Cierre con <span class="font-mono">DTE-05</span> sin rebaja de Kardex o cierre definitivo de saldo backorder OC-PO.</li>
  </ul>

  <div class="callout callout-danger">
    <div class="callout-title">🔒 Políticas Obligatorias de Control Interno</div>
    1. <strong>Segregación y Conteo Físico el Mismo Día:</strong> [4] Compras nunca afecta stock directamente; [3] Bodega debe contar físicamente toda OC-PO y DTE el día de la descarga.<br>
    2. <strong>Antigüedad Máxima en Cuenta 1104-09:</strong> Todo reclamo debe gestionarse y resolverse en un máximo de <strong>15 días calendario</strong> antes del cierre mensual.<br>
    3. <strong>Prohibición de Doble Rebaja en Kardex:</strong> Una <span class="font-mono">DTE-05</span> emitida por faltante de recepción SIEMPRE debe cerrarse desde el botón <em>↩️ Cerrar con Nota de Crédito DTE-05</em> de la recepción parcial (nunca como devolución física independiente).<br>
    4. <strong>Revisión de Cuarentena en Cruce OC vs. DTE:</strong> Nunca aprobar un DTE en Cuarentena ligado a una OC ya recibida en Bodega sin verificar la póliza y el folio CxP existentes.<br>
    5. <strong>Conciliación Previa al Cierre Mensual:</strong> Contabilidad [12] verificará que el saldo de <span class="font-mono">1104-09</span> coincida exactamente con la tarjeta <em>⚠️ Con Faltante / Reclamo</em>.
  </div>

  <div class="page-break"></div>
  <h1>11. Preguntas Frecuentes y Resolución de Problemas Comunes</h1>

  <div class="faq-item">
    <div class="faq-q">¿Si envío una Orden de Compra desde [4] Compras a Bodega, se afecta de inmediato el inventario o Contabilidad?</div>
    <p class="faq-a">No. Al pulsar <em>📤 Enviar a Bodega (Validación Física)</em>, la PO cambia a <strong>En Validación Bodega</strong> con 0 impacto en stock, CxP [9] ni Contabilidad [12]. Esos tres módulos solo se actualizan cuando <strong>[3] Bodega</strong> cuenta físicamente y confirma — y exclusivamente por las unidades realmente recibidas.</p>
  </div>

  <div class="faq-item">
    <div class="faq-q">¿Pueden [4] Compras y [12] Contabilidad sincronizar el mismo Buzón DTE sin duplicar facturas en Contabilidad?</div>
    <p class="faq-a">Sí. Ambos comparten la misma bandeja en vivo (con notificación flotante <em>toast</em> y etiqueta de origen <span class="font-mono">📍 Compras [4]</span> / <span class="font-mono">📍 Contabilidad [12]</span>). El servidor bloquea estrictamente cualquier duplicado con <strong>HTTP 409</strong> validando UUID, Número de Control, CxP, Pólizas y doble aprobación en Cuarentena.</p>
  </div>

  <div class="faq-item">
    <div class="faq-q">¿Qué pasa si la factura era de Contado (ya pagada) y hubo faltante en bodega?</div>
    <p class="faq-a">El sistema ingresa al Kardex [3] únicamente lo recibido, crea la póliza <strong>DEBE 1104-09 / HABER Inventario</strong> y marca la recepción como <em>Parcial (Con Faltante)</em> manteniendo la factura como <em>Liquidada</em> en CxP [9]. La cuenta <span class="font-mono">1104-09</span> controla el derecho de cobro o reposición ante el proveedor.</p>
  </div>

  <div class="faq-item">
    <div class="faq-q">¿Qué ocurre si el proveedor entrega el faltante o backorder en dos envíos separados?</div>
    <p class="faq-a">La función <em>📥 Recibir Faltante Pendiente</em> admite entregas complementarias parciales tanto para DTE como para OC-PO. En cada envío ingresa lo recibido hoy (en DTE reduce <span class="font-mono">1104-09</span> y la retención en CxP; en OC-PO genera póliza y ajuste CxP complementarios) hasta llegar al 100%.</p>
  </div>

  <div class="faq-item">
    <div class="faq-q">¿Puedo pagar al proveedor la parte de la mercadería que SÍ recibí antes de recibir la DTE-05?</div>
    <p class="faq-a">Sí. Al abrir el pago de esa factura en <strong>CxP [9]</strong>, el sistema propone automáticamente el monto seguro (<span class="font-mono">Saldo − Retenido</span>). Puede pagar esa parte sin inconveniente y el valor del faltante seguirá protegido hasta el cierre definitivo.</p>
  </div>

  <div class="faq-item">
    <div class="faq-q">Si cerré el faltante seleccionando una DTE-05 del Buzón, ¿debo ir luego a omitir esa DTE-05 en Bodega?</div>
    <p class="faq-a">No. ERP NyTEX marca automáticamente la recepción de bodega de esa <span class="font-mono">DTE-05</span> como <strong>Omitido</strong> y liquida su registro CxP auxiliar en la misma transacción.</p>
  </div>

  <div class="faq-item">
    <div class="faq-q">¿Por qué no debo ingresar una cantidad mayor a la facturada si llegó mercadería de más?</div>
    <p class="faq-a">Porque el motor 3-Way Match únicamente genera reclasificación automática para faltantes (<span class="font-mono">Recibido &lt; Facturado</span>). Ingresar una cantidad mayor inflaría el costo del Kardex [3] respecto a la póliza contable. Para sobrantes aceptados, confirme la cantidad facturada y solicite una <span class="font-mono">DTE-06</span> o factura adicional.</p>
  </div>

  <div class="footer-sign">
    ERP NyTEX © 2026 Consultores NyT S.A. de C.V. • Todos los derechos reservados.<br>
    Manual Oficial de Usuario — Recepción Física en Bodega (OC-PO &amp; DTE) y Control 3-Way Match • Módulos [3], [4], [9] y [12].
  </div>

</body>
</html>
`;

async function generatePdf() {
  const htmlPath = path.join(outDir, 'NyTEX_Manual_Control_Diferencias_Bodega_vs_Factura_3Way_Match.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  console.log('✅ Archivo HTML oficial guardado en:', htmlPath);

  const pdfPathFolder = path.join(outDir, 'NyTEX_Manual_Control_Diferencias_Bodega_vs_Factura_3Way_Match.pdf');
  const pdfPathRoot = path.join(
    manualsRoot,
    'Manual de Usuario - Control de Diferencias en Recepción de Bodega vs Factura (3-Way Match).pdf'
  );

  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });

    const page = await browser.newPage();
    const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'load' });

    await page.pdf({
      path: pdfPathFolder,
      format: 'A4',
      margin: {
        top: '15mm',
        bottom: '16mm',
        left: '14mm',
        right: '14mm'
      },
      displayHeaderFooter: true,
      headerTemplate:
        '<div style="font-family: Segoe UI, Arial, sans-serif; font-size: 7.5pt; color: #94A3B8; text-align: right; width: 100%; padding-right: 14mm;">ERP NyTEX — Control de Diferencias Bodega vs. Factura (3-Way Match)</div>',
      footerTemplate:
        '<div style="font-family: Segoe UI, Arial, sans-serif; font-size: 7.5pt; color: #94A3B8; text-align: center; width: 100%;">Página <span class="pageNumber"></span> de <span class="totalPages"></span> • Consultores NyT S.A. de C.V.</div>',
      printBackground: true
    });

    console.log('🎉 Archivo PDF oficial generado en:', pdfPathFolder);

    fs.copyFileSync(pdfPathFolder, pdfPathRoot);
    console.log('🎉 Copia PDF oficial guardada en:', pdfPathRoot);
  } catch (err) {
    console.error('❌ Error generando PDF con Playwright:', err);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
  }
}

generatePdf();
