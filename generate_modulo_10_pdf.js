const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const outDir = path.join(__dirname, 'Manuales de usuarios NyTEX', 'Fase 3 Advanced', 'Modulo 10 NyTEX Dirección de Finanzas & Tesorería');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log('🚀 Iniciando compilación del Manual Imprimible PDF: Módulo [10] Dirección de Finanzas & Tesorería...');

const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>ERP NyTEX — Módulo [10] Dirección de Finanzas & Tesorería</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

    :root {
      --primary: #0A2540;
      --secondary: #006EAD;
      --accent: #D97706;
      --success: #059669;
      --danger: #DC2626;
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
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--text);
      line-height: 1.55;
      font-size: 10pt;
      background-color: #FFFFFF;
      padding: 0;
    }

    .page {
      padding: 20px 0;
    }

    .page-break {
      page-break-before: always;
    }

    /* Portada */
    .cover-container {
      padding: 60px 40px;
      text-align: left;
      border-bottom: 4px solid var(--secondary);
    }

    .cover-badge {
      display: inline-block;
      background: #E0F2FE;
      color: #0369A1;
      font-size: 9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 4px 12px;
      border-radius: 6px;
      margin-bottom: 20px;
    }

    .cover-title {
      font-size: 26pt;
      font-weight: 900;
      color: var(--primary);
      line-height: 1.2;
      margin-bottom: 12px;
    }

    .cover-subtitle {
      font-size: 13pt;
      color: var(--text-muted);
      font-weight: 500;
      margin-bottom: 35px;
    }

    .tech-sheet {
      background: var(--bg-light);
      border: 1px solid var(--border);
      border-left: 4px solid var(--secondary);
      border-radius: 8px;
      padding: 18px 22px;
      margin-top: 25px;
      font-size: 9pt;
    }

    .tech-sheet h4 {
      color: var(--primary);
      font-size: 10pt;
      font-weight: 800;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .tech-sheet-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 20px;
    }

    .tech-sheet-item strong {
      color: var(--primary);
    }

    /* Headings */
    h1 {
      color: var(--primary);
      font-size: 16pt;
      font-weight: 800;
      border-bottom: 2px solid var(--border);
      padding-bottom: 6px;
      margin-top: 30px;
      margin-bottom: 14px;
      page-break-after: avoid;
    }

    h2 {
      color: var(--secondary);
      font-size: 12.5pt;
      font-weight: 700;
      margin-top: 22px;
      margin-bottom: 10px;
      page-break-after: avoid;
    }

    h3 {
      color: var(--primary);
      font-size: 11pt;
      font-weight: 700;
      margin-top: 16px;
      margin-bottom: 8px;
      page-break-after: avoid;
    }

    p {
      margin-bottom: 10px;
      text-align: justify;
    }

    /* Listas */
    ul, ol {
      margin-left: 20px;
      margin-bottom: 14px;
    }

    li {
      margin-bottom: 5px;
    }

    /* Callouts */
    .callout {
      border-radius: 8px;
      padding: 14px 18px;
      margin: 16px 0;
      font-size: 9.5pt;
      border-left: 4px solid;
      page-break-inside: avoid;
    }

    .callout-success {
      background: #F0FDF4;
      border-color: #10B981;
      color: #064E3B;
    }

    .callout-warning {
      background: #FFFBEB;
      border-color: #F59E0B;
      color: #78350F;
    }

    .callout-info {
      background: #EFF6FF;
      border-color: #3B82F6;
      color: #1E3A8A;
    }

    .callout-purple {
      background: #FAF5FF;
      border-color: #A855F7;
      color: #581C87;
    }

    .callout-title {
      font-weight: 800;
      font-size: 10pt;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Tablas */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 8.5pt;
      page-break-inside: avoid;
    }

    th {
      background: var(--primary);
      color: #FFFFFF;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 8pt;
      letter-spacing: 0.5px;
      padding: 8px 10px;
      text-align: left;
      border: 1px solid var(--primary);
    }

    td {
      padding: 7px 10px;
      border: 1px solid var(--border);
      vertical-align: middle;
    }

    tr:nth-child(even) {
      background-color: var(--bg-light);
    }

    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }

    .text-right {
      text-align: right;
    }

    .text-center {
      text-align: center;
    }

    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 7.5pt;
    }

    .badge-success { background: #DCFCE7; color: #166534; }
    .badge-warning { background: #FEF3C7; color: #92400E; }
    .badge-info { background: #E0F2FE; color: #075985; }
    .badge-purple { background: #F3E8FF; color: #6B21A8; }

    /* Diagram Containers */
    .diagram-box {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 16px;
      margin: 16px 0;
      page-break-inside: avoid;
    }

    .diagram-title {
      font-size: 9pt;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 12px;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .flow-steps {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .flow-node {
      background: #FFFFFF;
      border: 1px solid #94A3B8;
      border-radius: 6px;
      padding: 10px 8px;
      text-align: center;
      flex: 1;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .flow-node strong {
      display: block;
      color: var(--primary);
      font-size: 8.5pt;
      margin-bottom: 3px;
    }

    .flow-node span {
      font-size: 7.5pt;
      color: var(--text-muted);
      line-height: 1.2;
      display: block;
    }

    .flow-arrow {
      color: var(--secondary);
      font-weight: 900;
      font-size: 14pt;
    }

    /* Header y Footer en Impresión */
    @page {
      size: A4;
      margin: 16mm 14mm 16mm 14mm;
    }
  </style>
</head>
<body>

  <!-- PORTADA -->
  <div class="cover-container">
    <span class="cover-badge">ERP NyTEX • Suite Financiera Avanzada • Fase 3</span>
    <h1 class="cover-title">Módulo [10] — Dirección de Finanzas & Tesorería</h1>
    <div class="cover-subtitle">Manual de Usuario Oficial y Guía Operativa Integral de Capacitación Paso a Paso</div>

    <div class="tech-sheet">
      <h4>Ficha Técnica del Módulo y Localización Empresarial</h4>
      <div class="tech-sheet-grid">
        <div class="tech-sheet-item"><strong>Plataforma:</strong> ERP NyTEX Versión 4.0</div>
        <div class="tech-sheet-item"><strong>Fase Implementación:</strong> Fase 3: Advanced</div>
        <div class="tech-sheet-item"><strong>Circuito Operativo:</strong> Cash Management & Liquidity (CML)</div>
        <div class="tech-sheet-item"><strong>Moneda de Registro:</strong> Dólares de los Estados Unidos (USD)</div>
        <div class="tech-sheet-item"><strong>Interconexión:</strong> CxC [8], CxP [9], Contabilidad [12], Nómina [14], Admin. [27]</div>
        <div class="tech-sheet-item"><strong>Seguridad:</strong> Criptografía SHA-256 & Bitácora Inmutable</div>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- SECCIÓN 1: DEFINICIÓN Y FUNCIÓN -->
  <h1>1. Definición y Función del Módulo [10]</h1>

  <div class="callout callout-success">
    <div class="callout-title">Definición Ejecutiva</div>
    Así como el <strong>Módulo [2] NyTEX Ventas & Facturación</strong> gestiona el ciclo comercial completo dentro del circuito <em>Order-to-Cash (O2C)</em> (desde la cotización y la orden hasta el timbrado de la factura y su pase a entrega en almacén), el <strong>Módulo [10] NyTEX Dirección de Finanzas & Tesorería</strong> gestiona el ciclo integral de <strong>gestión de liquidez, tesorería y gobierno financiero</strong> dentro del circuito <strong>Cash Management & Liquidity (CML / Treasury Cycle)</strong>.<br><br>
    Su función primordial es custodiar, programar y registrar en tiempo real todos los flujos monetarios de la empresa (cuentas bancarias comerciales, cajas chicas operativas y fondos fijos rotativos), asegurando la <strong>conciliación bancaria al milímetro con sello criptográfico inmutable</strong> e interconectando la cobranza de <strong>Cuentas por Cobrar [8]</strong>, la dispersión de pagos de <strong>Cuentas por Pagar [9]</strong> y <strong>Nómina [14]</strong>, emitiendo automáticamente las <strong>Pólizas Contables de Ingresos, Egresos y Transferencias</strong> hacia <strong>Contabilidad Central [12]</strong>.
  </div>

  <div class="diagram-box">
    <div class="diagram-title">Circuito Integral de Liquidez y Tesorería en NyTEX</div>
    <div class="flow-steps">
      <div class="flow-node">
        <strong>[8] CxC & Cobranza</strong>
        <span>Recuperación de cartera y remesas comerciales</span>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-node" style="border: 2px solid #006EAD; background: #F0F9FF;">
        <strong style="color: #006EAD;">[10] Finanzas & Tesorería</strong>
        <span>Bancos, Cajas, Arqueos y Conciliación SHA-256</span>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-node">
        <strong>[9] CxP & Nómina [14]</strong>
        <span>Dispersión de pagos y salarios netos</span>
      </div>
      <div class="flow-arrow">➔</div>
      <div class="flow-node">
        <strong>[12] Contabilidad Central</strong>
        <span>Partida Doble Automática (Debe = Haber)</span>
      </div>
    </div>
  </div>

  <h2>Alcance Operativo del Módulo:</h2>
  <ul>
    <li><strong>Custodia y Monitoreo del Flujo Neto de Efectivo (Net Cash Flow):</strong> Centraliza en una sola pantalla los saldos consolidados de todas las cuentas bancarias maestras (Banco Agrícola, BBVA, Banco Cuscatlán), midiendo entradas, salidas y liquidez inmediata disponible.</li>
    <li><strong>Administración de Fondos Fijos y Arqueos Físicos de Caja:</strong> Control estricto de fondos asignados a cajas de mostrador, puntos de venta o plantas fabriles. Audita vales provisionales, ejecuta arqueos físicos con cálculo instantáneo de faltantes/sobrantes y emite reposiciones automáticas.</li>
    <li><strong>Conciliación Bancaria Automática y Periódica:</strong> Cotejo sistemático bidireccional entre los movimientos de libros contables del ERP y los extractos bancarios oficiales. Identifica partidas en tránsito y genera actas selladas con HASH SHA-256.</li>
    <li><strong>Cierres Operativos y Gobernanza Financiera:</strong> Protocolos de corte diario de cobranzas, corte semanal de pagos a proveedores, validación Three-Way Match y cierre mensual global con bitácora inmutable de auditoría interna.</li>
  </ul>

  <!-- SECCIÓN 2: MAPA COMPARATIVO -->
  <h1>2. Mapa Comparativo: Función y Circuito de los Módulos NyTEX</h1>

  <table>
    <thead>
      <tr>
        <th style="width: 25%;">Módulo NyTEX</th>
        <th style="width: 25%;">Circuito Empresarial</th>
        <th style="width: 50%;">Función Operativa Principal</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>[2] Ventas & Facturación</strong></td>
        <td>Order-to-Cash (O2C)</td>
        <td>Gestiona el ciclo comercial completo desde cotizaciones y pedidos hasta facturación electrónica y despacho en almacén.</td>
      </tr>
      <tr>
        <td><strong>[3] Compras & Abastecimiento</strong></td>
        <td>Procure-to-Pay (P2P)</td>
        <td>Gestiona el aprovisionamiento mediante órdenes de compra, controlando la recepción de proveedores y pasivos.</td>
      </tr>
      <tr>
        <td><strong>[4] Inventario & Control Stock</strong></td>
        <td>P2P / O2C / Plan-to-Produce</td>
        <td>Administra custodia física, catálogo maestro de SKUs, existencias en almacenes, kardex y valuación a costo promedio.</td>
      </tr>
      <tr>
        <td><strong>[8] Cuentas por Cobrar (CxC)</strong></td>
        <td>Order-to-Cash (O2C)</td>
        <td>Administra recuperación de cartera, líneas de crédito de clientes, estados de cuenta y aplicación de cobranza hacia tesorería.</td>
      </tr>
      <tr>
        <td><strong>[9] Cuentas por Pagar (CxP)</strong></td>
        <td>Procure-to-Pay (P2P)</td>
        <td>Administra obligaciones con proveedores, programación de pagos, calendario de vencimientos y retenciones fiscales.</td>
      </tr>
      <tr style="background: #F0F9FF;">
        <td><strong style="color: #006EAD;">[10] Finanzas & Tesorería</strong></td>
        <td><strong>Cash Management & Liquidity</strong></td>
        <td><strong>Custodia de liquidez:</strong> administra cuentas bancarias, cajas chicas, transferencias, arqueos, conciliación SHA-256 y cierres de control.</td>
      </tr>
      <tr>
        <td><strong>[12] Contabilidad Central</strong></td>
        <td>Record-to-Report (R2R)</td>
        <td><strong>Núcleo centralizador:</strong> consolida todas las transacciones en asientos de partida doble (&Delta; = 0.00), Balanza y declaraciones fiscales.</td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>

  <!-- SECCIÓN 3: ESTRUCTURA Y NAVEGACIÓN -->
  <h1>3. Estructura, Indicadores en Vivo (KPIs) y Navegación</h1>

  <p><strong>Ruta de acceso directo:</strong> <span class="font-mono">/app/tesoreria</span> (en producción: <span class="font-mono">https://nytex-erp-portal.onrender.com</span>, o desde el Portal en la tarjeta del <em>Módulo [10]</em>).</p>

  <h2>Indicadores Clave en la Cabecera Superior (KPIs en Vivo por Rango de Fechas):</h2>
  <p>Encima de los 4 indicadores se incluye la barra <strong>📅 Rango de Fechas (KPIs)</strong> con atajos rápidos (<em>Todo, Hoy, 7 días, 30 días, Mes Actual, Mes Anterior, Año Actual</em>), selectores de calendario <strong>Desde / Hasta</strong>, botón <strong>✕ Limpiar</strong> y botón <strong>📥 CSV</strong> para exportar los movimientos filtrados. Al elegir cualquier rango, los 4 KPIs y la tabla del Libro Mayor de Bancos se recalculan en sincronía:</p>
  <ul>
    <li><strong>Saldo Total en Bancos (con Saldo al Corte):</strong> Disponibilidad líquida inmediata consolidada; cuando se define una fecha <em>Hasta</em>, calcula el saldo al corte de dicha fecha y muestra debajo el saldo actual de hoy como referencia.</li>
    <li><strong>Ingresos Registrados:</strong> Entradas acumuladas y conteo de movimientos (cobros CxC, aportes y rendimientos) dentro del rango de fechas seleccionado.</li>
    <li><strong>Egresos / Pagos:</strong> Salidas acumuladas y conteo de movimientos (pagos a proveedores CxP, nóminas y servicios) dentro del rango de fechas seleccionado.</li>
    <li><strong>Flujo Neto del Período (Net Cash Flow):</strong> Diferencia matemática directa (Ingresos &minus; Egresos) del período analizado, indicando también el conteo de traspasos internos ejecutados en el rango.</li>
  </ul>

  <div class="callout callout-info">
    <div class="callout-title">Las 5 Pestañas de Control Interno y Planeación Financiera del Módulo [10]</div>
    1. <strong>[bancos] Cuentas Bancarias &amp; Libro Mayor:</strong> Saldos por institución, tarjetas de cuentas y registro de movimientos.<br>
    2. <strong>[cajas] Cajas &amp; Fondos Fijos:</strong> Supervisión de caja general, fondos rotativos y arqueos físicos con cálculo de sobrante/faltante.<br>
    3. <strong>[conciliacion] Conciliación Bancaria Mensual:</strong> Cotejo interactivo de extracto oficial vs libros contables y sellado criptográfico.<br>
    4. <strong>[cierres] Cierres Diarios &amp; Controles Internos:</strong> Cortes diarios de cobros/pagos, Three-Way Match y segregación de funciones.<br>
    5. <strong>[flujo] Flujo de Efectivo Proyectado (CFO):</strong> Cascada multi-año (1 a 5 años) integrada con Bancos, CxC [8], Costos, Nómina [14], Presupuestos Deptos. [27], CxP [9], Pasivos y Simulador Instantáneo de Inversiones CAPEX.
  </div>

  <!-- SECCIÓN 4: PROCEDIMIENTO 1 -->
  <h1>4. Procedimiento Operativo Detallado N° 1</h1>
  <h2>Integración Real Contabilidad [12] ↔ Tesorería [10]: Cuentas Corriente, Ahorros, Plazo Fijo, Caja y Traspasos</h2>

  <div class="callout callout-success">
    <div class="callout-title">Integración Bidireccional en Tiempo Real</div>
    Toda cuenta bancaria de Tesorería (<strong>Corriente</strong> <span class="font-mono">1101-01-xx</span>, <strong>Ahorros</strong> <span class="font-mono">1101-03-xx</span>, <strong>Plazo Fijo</strong> <span class="font-mono">1101-04-xx</span> y <strong>Caja</strong> <span class="font-mono">1101-05-xx</span>) opera sincronizada 1-a-1 con el Catálogo Contable del Módulo [12]. Cada operación genera su póliza en partida doble cuadrada en una transacción atómica.
  </div>

  <h3>A. Alta de Cuentas Bancarias Integradas (Desde Tesorería [10] o Contabilidad [12]):</h3>
  <ul>
    <li><strong>Desde Tesorería (<code>+ Nueva Cuenta Bancaria</code>):</strong> Permite crear cuentas <em>Cuenta Corriente</em> (<span class="font-mono">1101-01-xx</span>), <em>Cuenta de Ahorros</em> (<span class="font-mono">1101-03-xx</span>), <em>Depósito a Plazo Fijo</em> (<span class="font-mono">1101-04-xx</span>, con tasa anual %, plazo en días y fecha de vencimiento) o <em>Caja / Efectivo</em> (<span class="font-mono">1101-05-xx</span>). Automáticamente registra su subcuenta auxiliar en el Catálogo Contable [12] y genera la póliza de apertura si lleva saldo inicial.</li>
    <li><strong>Filtros, Intereses y Enlace Contable:</strong> La vista ofrece filtros por categoría (<em>Todas, Corriente, Ahorros, Plazo Fijo, Caja</em>), botón rápido <strong>📈 Intereses</strong> en Ahorros y Plazo Fijo, y enlace visible a la cuenta contable (<span class="font-mono">📖 1101-xx-xx</span>) en cada tarjeta.</li>
    <li><strong>Desde Contabilidad (<code>+ Nueva Cuenta Auxiliar</code> con autocompletado):</strong> Al seleccionar la cuenta padre <span class="font-mono">1101-01</span> (Corriente), <span class="font-mono">1101-03</span> (Ahorros), <span class="font-mono">1101-04</span> (Plazo Fijo) o <span class="font-mono">1101-05</span> (Caja), el sistema <strong>autocompleta automáticamente el siguiente código disponible</strong> (ej. <span class="font-mono">1101-03-01</span>), cambia el nivel a <em>Cuenta Auxiliar</em> y despliega el recuadro azul <strong>Integración Automática con Tesorería [10]</strong> (al cambiar el tipo bancario dentro del recuadro azul, el código y la cuenta padre se actualizan solos). Las cuentas auxiliares <span class="font-mono">1101-*</span> existentes también se sincronizan automáticamente al arrancar el servidor.</li>
    <li><strong>Sincronización Inversa por Póliza Manual:</strong> Si se registra una <em>Póliza Manual</em> en Contabilidad que afecte una cuenta bancaria vinculada, el saldo y el movimiento se reflejan automáticamente en Tesorería.</li>
  </ul>

  <h3>B. Registro de Movimientos Bancarios (Ingreso / Egreso):</h3>
  <ol>
    <li><strong>Apertura del Formulario:</strong> Presione <strong>"+ Movimiento Bancario"</strong> y seleccione <strong>"Ingreso (+)"</strong> o <strong>"Egreso (-)"</strong>.</li>
    <li><strong>Vinculación con Proveedor / Cliente y Facturas CxP / CxC:</strong> En <em>Egresos</em> puede seleccionar el <strong>Proveedor / Beneficiario</strong> (con buscador) y en <em>Ingresos</em> el <strong>Cliente</strong>. Automáticamente el sistema amarra su subcuenta auxiliar en Contabilidad [12] (<span class="font-mono">2101-01-xx</span> para Proveedores o <span class="font-mono">1105-01-xx</span> para Clientes), permite elegir una factura pendiente de <strong>CxP [9] / CxC [8]</strong> para amortizarla en el mismo paso y actualiza el saldo en cartera del socio de negocio.</li>
    <li><strong>Cuenta Bancaria y Buscador en Vivo de Contrapartida Contable [12]:</strong> Elija la cuenta bancaria (mostrando su código <span class="font-mono">1101-xx-xx</span>). Arriba del selector de <em>Contrapartida Contable [12]</em> cuenta con una casilla de filtro rápido (<strong>🔍 Filtrar por código o nombre</strong>) que, al escribir cualquier letra o número (ej. <span class="font-mono">6102</span>, <em>IVA</em>, <em>gasto</em>), filtra al instante el catálogo de cuentas y preselecciona la coincidencia. La previsualización muestra el nombre completo del banco y del tercero/contrapartida antes de confirmar.</li>
    <li><strong>Monto, Concepto y Referencia:</strong> Capture el monto en USD, descripción auditable y referencia bancaria. Revise la previsualización automática de partida doble y confirme para generar el folio único (<span class="font-mono">TX-ING-XXXX</span> / <span class="font-mono">TX-EGR-XXXX</span>) y su póliza vinculada (<span class="font-mono">📖 POL-2026-XXXX</span>).</li>
  </ol>

  <h3>C. Traspasos Atómicos entre Cuentas:</h3>
  <p>Accesible desde el botón <strong>"⇄ Traspaso entre Cuentas"</strong>, desde la opción <strong>"⇄ Traspaso"</strong> dentro del modal <em>Nuevo Movimiento en Tesorería</em> y desde el botón <strong>"⇄ Traspasar"</strong> en cada tarjeta bancaria. Soporta cualquier combinación (<em>Corriente → Ahorros, Corriente → Plazo Fijo, Ahorros → Corriente, Plazo Fijo → Corriente, Banco ↔ Caja</em>):</p>
  <ul>
    <li><strong>Operación Atómica Validada:</strong> Verifica saldo disponible en la cuenta origen, descuenta en origen y acredita en destino en un solo paso.</li>
    <li><strong>Doble Trazabilidad en Libro Mayor de Bancos:</strong> Registra automáticamente ambos movimientos vinculados (<strong>Traspaso Salida</strong> <span class="font-mono">TX-TRS-XXXX</span> y <strong>Traspaso Entrada</strong> <span class="font-mono">TX-TRE-XXXX</span>) con su badge de póliza contable.</li>
    <li><strong>Póliza de Diario Cuadrada:</strong> Emite automáticamente una <strong>Póliza de Diario</strong> (<strong>Debe:</strong> cuenta contable destino / <strong>Haber:</strong> cuenta contable origen) sin alterar ingresos ni gastos.</li>
  </ul>

  <div class="page-break"></div>

  <!-- SECCIÓN 5: PROCEDIMIENTO 2 -->
  <h1>5. Procedimiento Operativo Detallado N° 2</h1>
  <h2>Cajas Chicas, Fondos Fijos, Justificación de Vales y Protocolo de Arqueo Físico de Caja</h2>

  <div class="callout callout-warning">
    <div class="callout-title">El Principio Universal del Fondo Fijo (Fondo Imprest)</div>
    En cualquier momento, la suma del efectivo físico disponible más los comprobantes de gastos legítimos debe ser exactamente igual al Fondo Autorizado:<br><br>
    <strong class="font-mono">Efectivo Físico Contado + Comprobantes y Facturas por Rendir = Fondo Autorizado (&Delta; = $0.00 USD)</strong>
  </div>

  <h2>Alta, Edición y Control de Fondos Autorizados (1101-05-xx):</h2>
  <ul>
    <li><strong>Botón <code>➕ Nuevo Fondo Autorizado</code>:</strong> En <em>Tesorería → 💵 Cajas &amp; Fondos Fijos</em>, permite crear nuevas <strong>Cajas Chicas / Fondos Fijos</strong> o <strong>Cajas Generales</strong> definiendo nombre, responsable custodio, moneda, monto del Fondo Autorizado y cuenta bancaria de fondeo. Crea automáticamente su subcuenta auxiliar <span class="font-mono">1101-05-xx</span> en el Catálogo Contable [12], descuenta el monto del banco elegido y genera la <strong>Póliza de Diario</strong> de constitución cuadrada.</li>
    <li><strong>Botón <code>✏️ Editar Fondo</code> en cada tarjeta de caja:</strong> Permite modificar el Fondo Autorizado, el responsable, el nombre o el banco de fondeo. Si el fondo se amplía o se reduce, ajusta automáticamente efectivo y banco, genera la <strong>Póliza de Diario</strong> de ampliación/reintegro y deja registro en la <strong>bitácora de auditoría</strong>.</li>
    <li><strong>Selector de cuenta bancaria al <code>Reponer Fondo</code>:</strong> Abre un modal con el <strong>cálculo exacto</strong> del monto a reponer y un selector para elegir desde qué cuenta bancaria se dispersa la reposición.</li>
    <li><strong>Enlace visible <span class="font-mono">📖 1101-05-xx</span> y categoría Caja (<span class="font-mono">BCO-CAJA-03</span>):</strong> Cada tarjeta de caja despliega el enlace visible <span class="font-mono">📖 1101-05-xx</span> hacia su subcuenta en Contabilidad [12], y en la pestaña de Bancos la cuenta <span class="font-mono">BCO-CAJA-03</span> se muestra correctamente clasificada en la categoría <strong>Caja</strong>.</li>
  </ul>

  <h2>Protocolo de Arqueo Físico de Caja Paso a Paso:</h2>
  <ol>
    <li><strong>Apertura del Acta:</strong> En la pestaña <em>Cajas & Fondos Fijos</em>, haga clic en <strong>"Arqueo Físico"</strong> en la tarjeta de la caja a auditar.</li>
    <li><strong>Conteo Físico de Efectivo:</strong> Cuente los billetes y monedas en presencia del custodio e ingrese el total en <strong>"Efectivo Físico Contado ($)"</strong>.</li>
    <li><strong>Suma de Vales y Comprobantes:</strong> Totalice las facturas originales y vales provisionales vigentes no liquidados e ingrese el importe en <strong>"Comprobantes / Facturas ($)"</strong>.</li>
    <li><strong>Validación del Previsualizador de Cuadre:</strong>
      <ul>
        <li>Si &Delta; = $0.00: Dictamen <span class="badge badge-success">✓ Cuadrada</span>.</li>
        <li>Si &Delta; > +0.05: Dictamen <span class="badge badge-info">▲ Sobrante</span> (investigación de origen).</li>
        <li>Si &Delta; < -0.05: Dictamen <span class="badge badge-warning">▼ Faltante</span> (deducción al custodio).</li>
      </ul>
    </li>
    <li><strong>Certificación y Sellado:</strong> Redacte las notas de auditoría y presione <strong>"Confirmar y Sellar Arqueo"</strong>. Se genera el folio inmutable <span class="font-mono">ARQ-CAJA-XXXX</span>.</li>
  </ol>

  <h2>Protocolo de Reposición de Fondo Fijo (Reembolso de Caja Chica):</h2>
  <p>Cuando el efectivo disponible de la caja chica disminuye por consumo operativo (saldo menor al 30%):</p>
  <ul>
    <li>Haga clic en el botón naranja <strong>"Reponer Fondo"</strong>.</li>
    <li>El sistema calcula automáticamente el importe exacto a restituir (<span class="font-mono">Fondo Autorizado - Saldo Actual</span>).</li>
    <li>Se confirma el cargo a la cuenta bancaria operativa (ej. <em>BCO-BBVA-01</em>).</li>
    <li>El efectivo de la caja chica vuelve al 100%, los comprobantes por rendir pasan a $0.00 USD y se genera la <strong>Póliza Contable de Egreso</strong> cargando a cuentas de gastos menores.</li>
  </ul>

  <div class="page-break"></div>

  <!-- SECCIÓN 6: PROCEDIMIENTO 3 -->
  <h1>6. Procedimiento Operativo Detallado N° 3</h1>
  <h2>Conciliación Bancaria Automática, Identificación de Partidas en Tránsito y Cierre con Sello Criptográfico Inmutable (SHA-256)</h2>

  <div class="callout callout-info">
    <div class="callout-title">La Ecuación Canónica de Cuadre Bancario</div>
    <strong class="font-mono">Saldo según Libros ERP + Cheques Flotantes - Depósitos en Tránsito = Saldo según Extracto Bancario</strong><br><br>
    Diferencia de Cuadre (&Delta;) = Saldo Conciliado - Saldo según Libros = <strong>$0.00 USD (Cuadre al 100%)</strong>
  </div>

  <h2>Tipología de Partidas Conciliatorias:</h2>
  <ul>
    <li><strong>Depósitos en Tránsito:</strong> Remesas registradas en NyTEX que tardan 24 a 48 hrs en compensar en la cuenta bancaria.</li>
    <li><strong>Cheques Flotantes:</strong> Cheques emitidos a proveedores en [9] CxP que aún no han sido cobrados en ventanilla bancaria.</li>
    <li><strong>Notas de Débito Bancarias:</strong> Comisiones por transferencias Transfer365, anualidades de token o chequeras deducidas por el banco.</li>
    <li><strong>Notas de Crédito Bancarias:</strong> Rendimientos financieros acreditados directamente por la entidad financiera.</li>
  </ul>

  <h2>Paso a Paso para Ejecutar la Conciliación Mensual:</h2>
  <ol>
    <li><strong>Selección de Banco y Período:</strong> En la pestaña <em>Conciliación Bancaria Mensual</em>, elija la cuenta bancaria (ej. <em>BCO-BBVA-01</em>) y el mes contable (ej. <em>Octubre 2026</em>).</li>
    <li><strong>Cotejo Bidireccional (Punteo):</strong> Compare cada renglón del extracto oficial del banco contra la tabla de partidas de NyTEX. Al presionar el botón de estado, conmute de <span class="badge badge-warning">⏳ Pendiente</span> a <span class="badge badge-success">✓ Conciliado</span>.</li>
    <li><strong>Verificación de Diferencia Cero:</strong> Al cotejar todas las partidas, la tarjeta número 5 debe marcar exactamente: <span class="badge badge-success">&Delta; = $0.00 USD — Conciliación Cuadrada 100%</span>.</li>
    <li><strong>Emisión de Acta y Sellado SHA-256:</strong> Presione el botón morado <strong>"📜 Emitir Acta de Conciliación Firmada"</strong>. El sistema genera el <strong>Sello Criptográfico Inmutable (SHA-256)</strong> que bloquea el período bancario contra cualquier modificación retroactiva.</li>
  </ol>

  <!-- SECCIÓN 7: PROCEDIMIENTO 4 -->
  <h1>7. Procedimiento Operativo Detallado N° 4</h1>
  <h2>Cierres Diarios y Periódicos, Gobernanza Financiera y Bitácora Inmutable</h2>

  <div class="callout callout-purple">
    <div class="callout-title">Gobernanza y Segregación de Funciones (SoD)</div>
    Quien cobra no autoriza dispersiones de pago; quien recibe mercancía física en bodega no aprueba facturas de proveedores; y quien custodia los fondos no puede alterar los registros contables. Todo corte genera una huella digital SHA-256 inmutable en la bitácora de auditoría.
  </div>

  <h2>Los 4 Protocolos de Cierre Operativo en NyTEX:</h2>
  <ul>
    <li><strong>1. Cierre Diario de Cobranza (CLR-COB-XXXX):</strong> Auditoría de los recibos de cobro del día de [8] CxC contra depósitos bancarios reales.</li>
    <li><strong>2. Cierre Diario de Pagos a Proveedores (CLR-PAG-XXXX):</strong> Auditoría de las transferencias emitidas por [9] CxP, validando factura liquidada y retenciones aplicadas.</li>
    <li><strong>3. Cierre Periódico de Compras & Three-Way Match (CLR-COM-XXXX):</strong> Cotejo tripartito: <em>Orden de Compra == Entrada WMS == Factura Fiscal CxP</em>. Previene pasivos ocultos.</li>
    <li><strong>4. Cierre de Caja General y Remesa Bancaria (CLR-CAJ-XXXX):</strong> Arqueo de mostrador al final del día, deducción del fondo de cambio y depósito del excedente al banco.</li>
  </ul>

  <div class="page-break"></div>

  <!-- SECCIÓN 8: PROCEDIMIENTO 5 - FLUJO DE EFECTIVO PROYECTADO CFO -->
  <h1>8. Procedimiento Operativo Detallado N° 5</h1>
  <h2>Flujo de Efectivo Proyectado Corporativo (CFO Multi-Año) &amp; Simulador de Inversiones CAPEX</h2>

  <div class="callout callout-info">
    <div class="callout-title">Prueba de Estrés de Liquidez antes de Invertir (Estándar Corporativo / NIC 7)</div>
    La 5.ª pestaña <strong>📈 Flujo de Efectivo Proyectado (CFO)</strong> (accesible en <span class="font-mono">/app/tesoreria?tab=flujo</span> o desde el botón verde <em>📈 Flujo Corporativo &amp; Bancos [10] ➔</em> en Administración [27]) proyecta mes a mes de <strong>1 a 5 años (12 a 60 meses)</strong> el movimiento real del efectivo en bancos consolidando: <strong>Saldo Inicial Real en Bancos + Cajas</strong>, <strong>CxC [8]</strong>, <strong>Costos Directos</strong>, <strong>Nómina y Cargas Patronales [14]</strong>, <strong>Presupuestos por Departamento [27]</strong>, <strong>CxP [9]</strong>, <strong>Impuestos / Deuda</strong> e <strong>Inversiones CAPEX</strong>.
  </div>

  <h2>Paso a Paso Operativo del Flujo Proyectado y Simulador de Inversiones:</h2>
  <ol>
    <li><strong>Configuración de Horizonte y Fuentes ERP en Vivo:</strong> Seleccione <em>Año Inicial</em>, <em>Horizonte (1 a 5 años)</em>, <em>Colchón Mínimo Bancos ($ USD)</em> y las casillas de fuentes automáticas (<em>CxC [8]/CxP [9]</em>, <em>Nómina [14]</em> y <em>Presup. Deptos [27]</em>).</li>
    <li><strong>Simulador Instantáneo de Inversión (¿Alcanza el Efectivo?):</strong> En el panel <strong>🧪 Simulador Instantáneo de Inversión</strong>, digite el concepto, el <strong>Monto ($ USD)</strong> y seleccione <strong>Mes y Año</strong> en el calendario. El sistema evalúa en tiempo real el <em>Saldo Antes</em>, <em>Saldo Después</em>, <em>Mínimo Posterior</em> y emite el dictamen: <span class="badge badge-success">✅ SÍ ALCANZA EL EFECTIVO</span>, <span class="badge badge-warning">⚠️ ALCANZA BAJO COLCHÓN</span> o <span class="badge badge-purple">🔴 NO ALCANZA (Faltan $X + Financiamiento Sugerido)</span>.</li>
    <li><strong>Registro de Partidas Oficiales y Escenarios:</strong> Pulse <strong>💾 Guardar en Flujo Oficial</strong> o utilice <strong>💎 + Programar Inversión (CAPEX)</strong> / <strong>+ Nueva Partida</strong> para agregar ingresos, costos, gastos, pasivos, cuotas de préstamo o financiamiento (frecuencia <em>Único, Mensual, Trimestral, Semestral o Anual</em> + % crecimiento anual).</li>
    <li><strong>Análisis Gráfico, Multi-Año y Exportación:</strong> Revise la gráfica mensual de evolución bancaria, alterne entre cada año y <strong>📊 Resumen Multi-Año</strong>, encienda o apague partidas con <strong>● ON / ○ OFF</strong> para comparar escenarios y descargue el reporte con <strong>📥 Exportar Excel (CSV)</strong>.</li>
  </ol>

  <div class="page-break"></div>

  <!-- SECCIÓN 9: MATRIZ CONTABLE -->
  <h1>9. Matriz de Disparo e Impacto en Contabilidad Central [12]</h1>

  <p>Toda transacción operada en el Módulo [10] genera de forma inmediata su asiento en partida doble en el Libro Diario:</p>

  <table>
    <thead>
      <tr>
        <th style="width: 32%;">Evento en Tesorería [10]</th>
        <th style="width: 26%;">Cargo (Debe)</th>
        <th style="width: 26%;">Abono (Haber)</th>
        <th style="width: 16%; text-align: center;">Tipo Póliza</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Ingreso por Cobro CxC [8]</strong></td>
        <td>1102-01 Bancos Comerciales</td>
        <td>1103-01 Clientes Nacionales</td>
        <td class="text-center"><span class="badge badge-success">Ingreso</span></td>
      </tr>
      <tr>
        <td><strong>Egreso por Pago a Proveedor [9]</strong></td>
        <td>2101-01 Proveedores Nacionales</td>
        <td>1102-01 Bancos Comerciales</td>
        <td class="text-center"><span class="badge badge-warning">Egreso</span></td>
      </tr>
      <tr>
        <td><strong>Ingreso Extraordinario / Rendimiento</strong></td>
        <td>1102-01 Bancos Comerciales</td>
        <td>4102-01 Otros Ingresos Financieros</td>
        <td class="text-center"><span class="badge badge-success">Ingreso</span></td>
      </tr>
      <tr>
        <td><strong>Alta de Cuenta con Saldo Inicial (Corriente/Ahorros/Plazo Fijo/Caja)</strong></td>
        <td>1101-01/03/04/05-xx Subcuenta Bancaria</td>
        <td>3101-01 Capital Social / Saldo Inicial</td>
        <td class="text-center"><span class="badge badge-success">Ingreso</span></td>
      </tr>
      <tr>
        <td><strong>⇄ Traspaso entre Cuentas Propias</strong></td>
        <td>1101-xx-xx Cuenta Contable Destino</td>
        <td>1101-xx-xx Cuenta Contable Origen</td>
        <td class="text-center"><span class="badge badge-info">Diario / Traspaso</span></td>
      </tr>
      <tr>
        <td><strong>📈 Acreditación de Intereses (Ahorros / Plazo Fijo)</strong></td>
        <td>1101-03/04-xx Ahorros o Plazo Fijo</td>
        <td>4102-01 Otros Ingresos Financieros</td>
        <td class="text-center"><span class="badge badge-success">Ingreso</span></td>
      </tr>
      <tr>
        <td><strong>Egreso por Gastos / Comisiones</strong></td>
        <td>6102-01 Gastos Administrativos / Bancarios</td>
        <td>1101-xx-xx Subcuenta Bancaria Real</td>
        <td class="text-center"><span class="badge badge-warning">Egreso</span></td>
      </tr>
      <tr>
        <td><strong>Reposición de Caja Chica</strong></td>
        <td>6102-05 Gastos Menores Comprobados</td>
        <td>1101-xx-xx Subcuenta Bancaria Real</td>
        <td class="text-center"><span class="badge badge-warning">Egreso</span></td>
      </tr>
      <tr>
        <td><strong>Póliza Manual en Contabilidad [12] (sobre cuenta 1101-*)</strong></td>
        <td>Sincronización Inversa Automática</td>
        <td>Actualiza saldo y movimiento en Tesorería [10]</td>
        <td class="text-center"><span class="badge badge-purple">Bidireccional</span></td>
      </tr>
    </tbody>
  </table>

  <!-- SECCIÓN 10: POLÍTICAS Y AUDITORÍA -->
  <h1>10. Políticas Obligatorias y Protocolos de Auditoría Interna</h1>

  <div class="callout callout-warning">
    <div class="callout-title">Políticas de Control Financiero Obligatorias</div>
    1. <strong>Prohibición de Sobregiros no Autorizados:</strong> Ningún egreso bancario debe ejecutarse sin contar con disponibilidad líquida comprobada en el sistema.<br>
    2. <strong>Conservación de Soportes Digitales:</strong> Todo movimiento debe respaldarse con el archivo PDF o boleta física emitida por el banco, archivado bajo el folio <span class="font-mono">TX-XXXX</span>.<br>
    3. <strong>Plazo Máximo de Vales de Caja:</strong> Los vales provisionales de caja chica deben liquidarse en un plazo máximo de <strong>48 horas hábiles</strong>.<br>
    4. <strong>Candado de Cierre Mensual:</strong> El Módulo [12] Contabilidad Central no cerrará el período fiscal si existen cuentas bancarias sin conciliar o arqueos con dictamen de <em>Faltante</em>.
  </div>

  <div style="margin-top: 40px; padding-top: 15px; border-top: 1px solid var(--border); font-size: 8pt; color: var(--text-muted); text-align: center;">
    ERP NyTEX © 2026 Consultores NyT S.A. de C.V. • Todos los derechos reservados.<br>
    Manual Oficial de Operaciones Financieras y Tesorería • Circuito Cash Management & Liquidity (CML).
  </div>

</body>
</html>
`;

async function generatePdf() {
  const htmlPath = path.join(outDir, 'NyTEX_Modulo_10_Manual_Direccion_de_Finanzas_y_Tesoreria.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  console.log('✅ Archivo HTML base guardado en:', htmlPath);

  const pdfPath1 = path.join(outDir, 'NyTEX_Modulo_10_Manual_Direccion_de_Finanzas_y_Tesoreria.pdf');
  const pdfPath2 = path.join(outDir, 'Módulo 10 NyTEX Dirección de Finanzas & Tesorería - Manual de usuario.pdf');

  try {
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    const page = await browser.newPage();

    const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
    await page.goto(fileUrl, { waitUntil: 'domcontentloaded' });

    await page.pdf({
      path: pdfPath1,
      format: 'A4',
      margin: {
        top: '16mm',
        bottom: '16mm',
        left: '14mm',
        right: '14mm'
      },
      displayHeaderFooter: true,
      headerTemplate: '<div style="font-family: Inter, sans-serif; font-size: 8pt; color: #94A3B8; text-align: right; width: 100%; padding-right: 14mm;">ERP NyTEX — Módulo [10] Dirección de Finanzas & Tesorería</div>',
      footerTemplate: '<div style="font-family: Inter, sans-serif; font-size: 8pt; color: #94A3B8; text-align: center; width: 100%;">Página <span class="pageNumber"></span> de <span class="totalPages"></span> • Consultores NyT S.A. de C.V.</div>',
      printBackground: true
    });

    console.log('🎉 Archivo PDF oficial generado con éxito:', pdfPath1);

    fs.copyFileSync(pdfPath1, pdfPath2);
    console.log('🎉 Copia PDF generada con éxito:', pdfPath2);

    await browser.close();
  } catch (err) {
    console.error('❌ Error generando PDF con Playwright:', err);
  }
}

generatePdf();
