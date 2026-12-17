# -*- coding: utf-8 -*-
"""
Generador del Manual Oficial en formato Word (.docx):
Módulo [10] NyTEX Dirección de Finanzas & Tesorería
"""

import os
import sys

sys.stdout.reconfigure(encoding='utf-8')
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def add_callout(doc, title, text, bg_hex="F0FDF4", border_hex="10B981"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, bg_hex)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)
    
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(f'<w:tcBorders {nsdecls("w")}><w:left w:val="single" w:sz="24" w:space="0" w:color="{border_hex}"/><w:top w:val="none"/><w:right w:val="none"/><w:bottom w:val="none"/></w:tcBorders>')
    tcPr.append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(2)
    run_title = p.add_run(f"{title}\n")
    run_title.bold = True
    run_title.font.name = "Arial"
    run_title.font.size = Pt(10.5)
    run_title.font.color.rgb = RGBColor.from_string(border_hex)
    
    run_text = p.add_run(text)
    run_text.font.name = "Arial"
    run_text.font.size = Pt(9.5)
    run_text.font.color.rgb = RGBColor(40, 40, 40)
    doc.add_paragraph()

def style_table(table, col_widths, headers, data, align_rights=[]):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    # Header row
    hdr_cells = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr_cells[i].text = h
        set_cell_background(hdr_cells[i], "0A2540")
        set_cell_margins(hdr_cells[i], top=120, bottom=120, left=140, right=140)
        p = hdr_cells[i].paragraphs[0]
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        if i in align_rights:
            p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        for r in p.runs:
            r.font.name = "Arial"
            r.font.size = Pt(9)
            r.font.bold = True
            r.font.color.rgb = RGBColor(255, 255, 255)
            
    # Data rows
    for r_idx, row_data in enumerate(data):
        row_cells = table.add_row().cells
        bg_color = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
        for c_idx, val in enumerate(row_data):
            row_cells[c_idx].text = str(val)
            set_cell_background(row_cells[c_idx], bg_color)
            set_cell_margins(row_cells[c_idx], top=90, bottom=90, left=130, right=130)
            p = row_cells[c_idx].paragraphs[0]
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            if c_idx in align_rights:
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            for r in p.runs:
                r.font.name = "Arial"
                r.font.size = Pt(8.5)
                r.font.color.rgb = RGBColor(30, 41, 59)
                
    # Widths
    for row in table.rows:
        for idx, width in enumerate(col_widths):
            row.cells[idx].width = Inches(width)

def build_document():
    doc = docx.Document()
    
    # Page setup - Margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.85)
        section.right_margin = Inches(0.85)
        
        # Header & Footer
        header = section.header
        hp = header.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        hrun = hp.add_run("ERP NyTEX — Módulo [10] Dirección de Finanzas & Tesorería | Manual Operativo Oficial")
        hrun.font.name = "Arial"
        hrun.font.size = Pt(8)
        hrun.font.color.rgb = RGBColor(140, 140, 140)
        
        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        frun = fp.add_run("Documento Oficial de Capacitación • Consultores NyT S.A. de C.V. • Confidencial")
        frun.font.name = "Arial"
        frun.font.size = Pt(8)
        frun.font.color.rgb = RGBColor(140, 140, 140)

    # -------------------------------------------------------------
    # PORTADA / COVER PAGE
    # -------------------------------------------------------------
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(40)
    title_p.paragraph_format.space_after = Pt(6)
    r_tag = title_p.add_run("ERP NyTEX • CIRCUITO CASH MANAGEMENT & LIQUIDITY (CML)\n")
    r_tag.font.name = "Arial"
    r_tag.font.size = Pt(11)
    r_tag.font.bold = True
    r_tag.font.color.rgb = RGBColor(0, 110, 173) # #006EAD
    
    r_title = title_p.add_run("Módulo [10] — Dirección de Finanzas & Tesorería")
    r_title.font.name = "Arial"
    r_title.font.size = Pt(24)
    r_title.font.bold = True
    r_title.font.color.rgb = RGBColor(10, 37, 64) # #0A2540
    
    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_after = Pt(25)
    r_sub = sub_p.add_run("Manual de Usuario Oficial y Guía Operativa Integral de Capacitación Tarea por Tarea")
    r_sub.font.name = "Arial"
    r_sub.font.size = Pt(13)
    r_sub.font.color.rgb = RGBColor(100, 116, 139)

    add_callout(doc, "FICHA TÉCNICA DE IMPLEMENTACIÓN EMPRESARIAL",
                "• Ecosistema: ERP NyTEX Versión 4.0\n"
                "• Fase de Implementación: Fase 3: Advanced (Disponible en Suite Financiera Express & Advanced)\n"
                "• Circuito Operativo: Cash Management & Liquidity (CML) / Treasury Lifecycle\n"
                "• Moneda Base: Dólares de los Estados Unidos (USD)\n"
                "• Módulos Interconectados: [2] Ventas, [3] Compras, [8] CxC, [9] CxP, [12] Contabilidad Central, [14] Nómina, [27] Administración\n"
                "• Fecha de Actualización: Diciembre 2026 • Consultores NyT S.A. de C.V.",
                bg_hex="F0F9FF", border_hex="0284C7")

    doc.add_page_break()

    # -------------------------------------------------------------
    # TABLA DE CONTENIDOS
    # -------------------------------------------------------------
    h_toc = doc.add_heading(level=1)
    r_toc = h_toc.add_run("Índice de Contenido General")
    r_toc.font.name = "Arial"
    r_toc.font.color.rgb = RGBColor(10, 37, 64)

    toc_items = [
        "1. Definición y Función del Módulo [10] dentro del Circuito CML",
        "2. Mapa Comparativo de Circuitos y Módulos NyTEX",
        "3. Estructura, Indicadores en Vivo (KPIs) y Navegación del Módulo",
        "4. Procedimiento Operativo Detallado N° 1: Integración Contabilidad [12] ↔ Tesorería [10], Cuentas Bancarias y Traspasos",
        "5. Procedimiento Operativo Detallado N° 2: Cajas Chicas, Fondos Autorizados, Justificación de Vales y Protocolo de Arqueo Físico de Caja",
        "6. Procedimiento Operativo Detallado N° 3: Conciliación Bancaria Automática, Identificación de Partidas en Tránsito y Cierre con Sello Criptográfico Inmutable (SHA-256)",
        "7. Procedimiento Operativo Detallado N° 4: Cierres Diarios y Periódicos, Gobernanza Financiera, Segregación de Funciones y Bitácora Inmutable",
        "8. Procedimiento Operativo Detallado N° 5: Flujo de Efectivo Proyectado Corporativo (CFO Multi-Año) & Simulador de Inversiones CAPEX",
        "9. Matriz de Disparo e Impacto Automático en el Módulo [12] Contabilidad Central",
        "10. Buenas Prácticas, Políticas Obligatorias y Protocolos de Auditoría Interna"
    ]

    for item in toc_items:
        p_item = doc.add_paragraph()
        p_item.paragraph_format.space_before = Pt(3)
        p_item.paragraph_format.space_after = Pt(3)
        r = p_item.add_run(item)
        r.font.name = "Arial"
        r.font.size = Pt(10)
        r.font.bold = True
        r.font.color.rgb = RGBColor(30, 41, 59)

    doc.add_paragraph().paragraph_format.space_after = Pt(20)

    # -------------------------------------------------------------
    # SECCIÓN 1: DEFINICIÓN Y FUNCIÓN
    # -------------------------------------------------------------
    h1 = doc.add_heading(level=1)
    r1 = h1.add_run("1. Definición y Función del Módulo [10] dentro del Circuito CML")
    r1.font.name = "Arial"
    r1.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "DEFINICIÓN EJECUTIVA DEL MÓDULO [10]",
                "Así como el Módulo [2] NyTEX Ventas & Facturación gestiona el ciclo comercial completo dentro del circuito Order-to-Cash (O2C) "
                "(desde la cotización y el pedido hasta el timbrado de la factura y su pase a entrega en almacén), el Módulo [10] NyTEX Dirección de Finanzas & Tesorería "
                "gestiona el ciclo integral de gestión de liquidez, tesorería y gobierno financiero dentro del circuito Cash Management & Liquidity (CML / Treasury Cycle).\n\n"
                "Su función primordial es custodiar, programar y registrar en tiempo real todos los flujos monetarios de la empresa (cuentas bancarias comerciales, cajas chicas operativas "
                "y fondos fijos rotativos), asegurando la conciliación bancaria al milímetro con sello criptográfico inmutable e interconectando la cobranza de Cuentas por Cobrar [8], "
                "la dispersión de pagos de Cuentas por Pagar [9] y Nómina [14], emitiendo automáticamente las Pólizas Contables de Ingresos, Egresos y Transferencias hacia Contabilidad Central [12].",
                bg_hex="F0FDF4", border_hex="10B981")

    p_obj = doc.add_paragraph()
    p_obj.paragraph_format.space_after = Pt(6)
    r_obj_title = p_obj.add_run("¿Para qué se utiliza y cuál es su alcance operativo?\n")
    r_obj_title.bold = True
    r_obj_title.font.size = Pt(11)
    
    alcance_bullets = [
        ("Custodia y Monitoreo del Flujo Neto de Efectivo (Net Cash Flow): ", "Centraliza en una sola vista los saldos consolidados de todas las cuentas bancarias institucionales (Banco Agrícola, BBVA, Banco Cuscatlán, etc.), midiendo entradas, salidas y liquidez inmediata disponible en tiempo real."),
        ("Administración de Fondos Fijos y Arqueos Físicos de Caja: ", "Control estricto de fondos asignados a cajas de mostrador, puntos de venta o plantas fabriles. Permite auditar vales provisionales, ejecutar arqueos físicos con cálculo instantáneo de faltantes o sobrantes y solicitar reposiciones con cargo bancario directo."),
        ("Conciliación Bancaria Automática y Periódica: ", "Cotejo sistemático bidireccional entre los movimientos registrados en libros contables del ERP y los extractos oficiales emitidos por las instituciones financieras. Detecta partidas en tránsito y genera actas selladas con HASH SHA-256."),
        ("Cierres Operativos y Gobernanza Financiera: ", "Protocolos de corte diario de cobranzas, corte semanal de pagos a proveedores, validación Three-Way Match y cierre mensual global con bitácora inmutable de auditoría interna.")
    ]

    for title, desc in alcance_bullets:
        bp = doc.add_paragraph(style='List Bullet')
        bp.paragraph_format.space_after = Pt(4)
        rt = bp.add_run(title)
        rt.bold = True
        rt.font.name = "Arial"
        rt.font.size = Pt(9.5)
        rt.font.color.rgb = RGBColor(10, 37, 64)
        rd = bp.add_run(desc)
        rd.font.name = "Arial"
        rd.font.size = Pt(9.5)

    # -------------------------------------------------------------
    # SECCIÓN 2: MAPA COMPARATIVO
    # -------------------------------------------------------------
    h2 = doc.add_heading(level=1)
    r2 = h2.add_run("2. Mapa Comparativo: Función y Circuito de los Módulos NyTEX")
    r2.font.name = "Arial"
    r2.font.color.rgb = RGBColor(10, 37, 64)

    p_map = doc.add_paragraph()
    p_map.add_run("El siguiente cuadro ubica al Módulo [10] dentro de la arquitectura del ERP NyTEX junto con los módulos precedentes:")

    tbl_map = doc.add_table(rows=1, cols=3)
    col_w_map = [1.8, 1.8, 3.4]
    headers_map = ["Módulo NyTEX", "Circuito Empresarial", "Función Operativa Principal"]
    data_map = [
        ["[2] Ventas & Facturación", "Order-to-Cash (O2C)", "Gestiona el ciclo comercial desde cotizaciones y pedidos hasta facturación electrónica y despacho en almacén."],
        ["[3] Compras & Abastecimiento", "Procure-to-Pay (P2P)", "Gestiona el aprovisionamiento mediante órdenes de compra, controlando la recepción de proveedores y pasivos."],
        ["[4] Inventario & Control de Stock", "P2P / O2C / Plan-to-Produce", "Administra la custodia física, catálogo maestro de SKUs, existencias en almacenes, kardex y valuación a costo promedio."],
        ["[8] Cuentas por Cobrar (CxC & Cartera)", "Order-to-Cash (O2C)", "Administra la recuperación de cartera, líneas de crédito de clientes, estados de cuenta y aplicación de cobranza hacia tesorería."],
        ["[9] Cuentas por Pagar & Pasivos (CxP)", "Procure-to-Pay (P2P)", "Administra las obligaciones financieras contraídas con proveedores, programación de pagos y calendario de vencimientos."],
        ["[10] Dirección de Finanzas & Tesorería", "Cash Management & Liquidity (CML)", "Custodia de liquidez: administra cuentas bancarias, cajas chicas, transferencias, arqueos, conciliación bancaria con SHA-256 y cierres de control."],
        ["[12] Contabilidad Central & Pólizas", "Record-to-Report (R2R)", "Núcleo centralizador: consolida todas las transacciones en asientos de partida doble (Delta = 0.00), Balanza de Comprobación y declaraciones fiscales."]
    ]
    style_table(tbl_map, col_w_map, headers_map, data_map)
    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # -------------------------------------------------------------
    # SECCIÓN 3: ESTRUCTURA, KPIS Y NAVEGACIÓN
    # -------------------------------------------------------------
    h3 = doc.add_heading(level=1)
    r3 = h3.add_run("3. Estructura, Indicadores en Vivo (KPIs) y Navegación del Módulo")
    r3.font.name = "Arial"
    r3.font.color.rgb = RGBColor(10, 37, 64)

    p_nav = doc.add_paragraph()
    p_nav.add_run("• Ruta de acceso directo en entorno web: ").bold = True
    p_nav.add_run("/app/tesoreria (https://nytex-erp-portal.onrender.com)\n")
    p_nav.add_run("• Acceso desde menú lateral: ").bold = True
    p_nav.add_run("Portal NyTEX ➔ Módulo [10] Dirección de Finanzas & Tesorería.")

    p_kpi_desc = doc.add_paragraph()
    p_kpi_desc.add_run(
        "Justo encima de las tarjetas ejecutivas se ubica la barra '📅 Rango de Fechas (KPIs)' para analizar la tesorería en cualquier período "
        "(atajos rápidos: Todo, Hoy, 7 días, 30 días, Mes Actual, Mes Anterior y Año Actual; selectores calendario Desde / Hasta; botón '✕ Limpiar' "
        "y exportación directa '📥 CSV'). Al aplicar un rango, los 4 indicadores y el Libro Mayor de Bancos se recalculan sincronizados en tiempo real:"
    )

    kpis = [
        ("Saldo Total en Bancos (y Saldo al Corte): ", "Muestra la disponibilidad líquida consolidada; cuando se elige una fecha 'Hasta', calcula automáticamente el saldo bancario al corte de esa fecha manteniendo visible el saldo actual de hoy como referencia."),
        ("Ingresos Registrados: ", "Sumatoria y conteo de depósitos de cobranza comercial, aportaciones y rendimientos dentro del rango de fechas seleccionado."),
        ("Egresos / Pagos: ", "Sumatoria y conteo de dispersiones a proveedores, pagos de planillas/nómina y gastos dentro del rango de fechas seleccionado."),
        ("Flujo Neto del Período (Net Cash Flow): ", "Diferencia matemática directa (Ingresos - Egresos) del rango elegido, indicando además el conteo de traspasos internos ejecutados en el período.")
    ]
    for k_title, k_desc in kpis:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(k_title)
        rt.bold = True
        bp.add_run(k_desc)

    add_callout(doc, "BARRA DE PESTAÑAS DE CONTROL INTERNO Y PLANEACIÓN FINANCIERA",
                "El módulo se divide en 5 áreas integradas de control y proyección ejecutiva:\n"
                "1. [bancos] Cuentas Bancarias & Libro Mayor: Saldos por banco y registro de movimientos.\n"
                "2. [cajas] Cajas & Fondos Fijos: Administración de caja general, fondos rotativos y arqueos.\n"
                "3. [conciliacion] Conciliación Bancaria Mensual: Cotejo de extracto bancario vs libro mayor y sello criptográfico.\n"
                "4. [cierres] Cierres Diarios & Controles Internos: Cortes diarios de cobros/pagos y segregación de funciones.\n"
                "5. [flujo] Flujo de Efectivo Proyectado (CFO): Cascada corporativa multi-año (1 a 5 años) conectada a Bancos, CxC [8], Costos, Nómina [14], Presupuestos Deptos. [27], CxP [9], Pasivos y Simulador Instantáneo de Inversiones CAPEX.",
                bg_hex="F8FAFC", border_hex="3B82F6")

    doc.add_page_break()

    # -------------------------------------------------------------
    # SECCIÓN 4: PROCEDIMIENTO DETALLADO N° 1
    # -------------------------------------------------------------
    h4 = doc.add_heading(level=1)
    r4 = h4.add_run("4. Procedimiento Operativo Detallado N° 1:\nRegistro de Movimientos Bancarios y Transferencias entre Cuentas")
    r4.font.name = "Arial"
    r4.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "OBJETIVO DEL PROCEDIMIENTO N° 1",
                "Garantizar que todo flujo monetario que ingrese o egrese de las cuentas bancarias institucionales quede registrado en tiempo real, "
                "actualizando la disponibilidad líquida y generando en milisegundos su correspondiente Póliza Contable de Ingreso o Egreso en partida doble "
                "con cuadre estricto (Delta = $0.00 USD).",
                bg_hex="F0FDF4", border_hex="10B981")

    p_step1_intro = doc.add_paragraph()
    p_step1_intro.add_run("Paso a Paso Operativo para Registrar un Movimiento Bancario:").bold = True

    p_alta_title = doc.add_paragraph()
    p_alta_title.paragraph_format.space_before = Pt(6)
    p_alta_title.add_run("A. Alta de Cuentas Bancarias Integradas (Corriente, Ahorros, Plazo Fijo y Caja):").bold = True

    steps_alta = [
        ("Botón '+ Nueva Cuenta Bancaria' (Tesorería [10]): ", "Permite crear cuentas de tipo Cuenta Corriente (1101-01-xx), Cuenta de Ahorros (1101-03-xx), Depósito a Plazo Fijo (1101-04-xx, con tasa de interés anual %, plazo en días y fecha de vencimiento) o Caja / Efectivo (1101-05-xx)."),
        ("Creación Automática en Catálogo Contable [12]: ", "Al guardar la cuenta, el sistema registra automáticamente su subcuenta auxiliar en el Catálogo Contable [12] y, si se captura un saldo inicial mayor a $0.00, emite la póliza de apertura cuadrada."),
        ("Filtros, Intereses y Enlace Contable en Tarjetas: ", "La vista de bancos incluye filtros por categoría (Todas, Corriente, Ahorros, Plazo Fijo, Caja), botón rápido '📈 Intereses' en cuentas de Ahorros y Plazo Fijo para acreditar rendimientos, y el enlace visible a la cuenta contable (📖 1101-xx-xx) en cada tarjeta."),
        ("Sincronización Bidireccional Inteligente desde Contabilidad [12]: ", "En '+ Nueva Cuenta Auxiliar' de Contabilidad [12], al seleccionar la cuenta padre 1101-01 (Corriente), 1101-03 (Ahorros), 1101-04 (Plazo Fijo) o 1101-05 (Caja), el sistema autocompleta automáticamente el siguiente código disponible (ej. 1101-03-01), fija el nivel en Cuenta Auxiliar y despliega el recuadro azul 'Integración Automática con Tesorería [10]' (si se cambia el tipo bancario dentro del recuadro azul, el código y la cuenta padre también se actualizan solos). Las cuentas 1101-* existentes se sincronizan automáticamente al arrancar el servidor y toda Póliza Manual que afecte una cuenta bancaria vinculada refleja al instante el saldo y movimiento en Tesorería.")
    ]
    for s_title, s_desc in steps_alta:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(s_title)
        rt.bold = True
        bp.add_run(s_desc)

    p_mov_title = doc.add_paragraph()
    p_mov_title.paragraph_format.space_before = Pt(8)
    p_mov_title.add_run("B. Registro de Movimientos Bancarios (Ingresos y Egresos):").bold = True

    steps1 = [
        ("Paso 1: Apertura del Formulario: ", "En la cabecera de Tesorería, hacer clic en '+ Movimiento Bancario'. Se despliega el modal 'Nuevo Movimiento en Tesorería' con selector de operación: Ingreso (+), Egreso (-) o ⇄ Traspaso."),
        ("Paso 2: Vinculación con Proveedor / Cliente y Factura Pendiente CxP / CxC (Opcional): ", "En Egresos permite elegir el Proveedor / Beneficiario (con buscador en vivo) y en Ingresos el Cliente. Al elegir un tercero, el sistema amarra automáticamente su subcuenta contable auxiliar en Contabilidad [12] (2101-01-xx para Proveedores o 1105-01-xx para Clientes), permite aplicar el pago/cobro a una factura pendiente de CxP [9] o CxC [8] (autollenando monto, concepto y referencia) y actualiza automáticamente el saldo del tercero."),
        ("Paso 3: Selección de Cuenta Bancaria y Buscador Rápido de Contrapartida Contable [12]: ", "Elegir la cuenta bancaria (mostrando su código 1101-xx-xx y saldo disponible). Encima del desplegable 'Contrapartida Contable [12]' se incluye una casilla de búsqueda en vivo ('🔍 Filtrar por código o nombre'): al escribir cualquier letra o número (ej. 6102, IVA, gasto, proveedor), el listado se filtra instantáneamente mostrando el conteo de coincidencias y preseleccionando la cuenta encontrada. La previsualización muestra el nombre completo de cada cuenta (y el tercero amarrado) antes de contabilizar."),
        ("Paso 3: Captura de Monto, Concepto y Referencia: ", "Digitar el importe en USD, redactar el concepto auditable e ingresar la referencia bancaria (Transfer365, ACH, cheque o boleta)."),
        ("Paso 4: Previsualización y Contabilización Atómica: ", "Revisar la previsualización de partida doble y presionar 'Confirmar y Contabilizar'. El sistema emite el folio único TX-ING-XXXX o TX-EGR-XXXX, guarda la póliza vinculada (📖 POL-2026-XXXX) y actualiza ambos módulos en una transacción atómica.")
    ]
    for s_title, s_desc in steps1:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(s_title)
        rt.bold = True
        bp.add_run(s_desc)

    p_transf_title = doc.add_paragraph()
    p_transf_title.paragraph_format.space_before = Pt(8)
    p_transf_title.add_run("C. Traspasos Atómicos entre Cuentas (Corriente, Ahorros, Plazo Fijo y Caja):").bold = True

    p_transf_desc = doc.add_paragraph()
    p_transf_desc.add_run(
        "Disponible desde el botón superior '⇄ Traspaso entre Cuentas', la opción '⇄ Traspaso' dentro del modal Nuevo Movimiento en Tesorería "
        "y el botón '⇄ Traspasar' en cada tarjeta bancaria. Permite mover fondos entre cualquier combinación (Corriente ➔ Ahorros, Corriente ➔ Plazo Fijo, "
        "Ahorros ➔ Corriente, Plazo Fijo ➔ Corriente, Banco ⇄ Caja):\n"
        "1. Validación y Ejecución Atómica: Valida saldo disponible suficiente en la cuenta origen, descuenta de la cuenta origen y acredita en la cuenta destino en una sola operación.\n"
        "2. Trazabilidad en Libro Mayor de Bancos: Registra automáticamente ambos movimientos vinculados ('Traspaso Salida' TX-TRS-XXXX y 'Traspaso Entrada' TX-TRE-XXXX) con su badge de póliza contable.\n"
        "3. Póliza de Diario Cuadrada sin Alterar Resultados: Genera automáticamente una Póliza de Diario en Contabilidad [12] (Debe: subcuenta contable destino 1101-xx-xx / Haber: subcuenta contable origen 1101-xx-xx), sin alterar ingresos ni gastos."
    )

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # -------------------------------------------------------------
    # SECCIÓN 5: PROCEDIMIENTO DETALLADO N° 2
    # -------------------------------------------------------------
    h5 = doc.add_heading(level=1)
    r5 = h5.add_run("5. Procedimiento Operativo Detallado N° 2:\nCajas Chicas, Fondos Fijos, Justificación de Vales y Protocolo de Arqueo Físico de Caja")
    r5.font.name = "Arial"
    r5.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "EL PRINCIPIO UNIVERSAL DEL FONDO FIJO (FONDO IMPREST)",
                "En cualquier momento del tiempo, el dinero en efectivo físico contado sumado a los comprobantes de gastos legítimos por rendir debe ser matemáticamente idéntico al Fondo Autorizado:\n\n"
                "Efectivo Físico Contado + Comprobantes y Facturas por Rendir = Fondo Autorizado (Delta = $0.00 USD)",
                bg_hex="FFFBEB", border_hex="D97706")

    p_fnd_title = doc.add_paragraph()
    p_fnd_title.paragraph_format.space_before = Pt(6)
    p_fnd_title.add_run("Definición, Alta y Edición de Fondos Autorizados (Integración Contable 1101-05-xx):").bold = True

    fnd_steps = [
        ("Botón '➕ Nuevo Fondo Autorizado': ", "En Tesorería → '💵 Cajas & Fondos Fijos', permite crear nuevas Cajas Chicas / Fondos Fijos o Cajas Generales definiendo nombre, responsable custodio, moneda, monto del Fondo Autorizado y cuenta bancaria de fondeo. Crea automáticamente su subcuenta auxiliar 1101-05-xx en el Catálogo Contable [12], descuenta el monto del banco elegido y genera la Póliza de Diario de constitución cuadrada."),
        ("Botón '✏️ Editar Fondo' en cada tarjeta de caja: ", "Permite modificar el Fondo Autorizado, el responsable, el nombre o el banco de fondeo. Si el fondo se amplía o se reduce, ajusta automáticamente efectivo y banco, genera la Póliza de Diario de ampliación/reintegro y deja registro en la bitácora de auditoría."),
        ("Selector de cuenta bancaria al 'Reponer Fondo': ", "Al pulsar 'Reponer Fondo', se abre un modal con el cálculo exacto del monto a reponer (Fondo Autorizado menos saldo actual en efectivo) y un selector para elegir desde qué cuenta bancaria se dispersa la reposición."),
        ("Enlace visible '📖 1101-05-xx' y categoría Caja (BCO-CAJA-03): ", "Cada tarjeta de caja muestra el enlace visible '📖 1101-05-xx' conectado directamente con su subcuenta en Contabilidad [12], y en la pestaña de Bancos la cuenta BCO-CAJA-03 aparece clasificada correctamente dentro de la categoría Caja.")
    ]
    for st, sd in fnd_steps:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(st)
        rt.bold = True
        bp.add_run(sd)

    p_cajas_diff = doc.add_paragraph()
    p_cajas_diff.add_run("Diferenciación Operativa de Cajas en NyTEX:\n").bold = True
    p_cajas_diff.add_run(
        "• Caja General (CAJA-GEN-01): Receptora de pagos de mostrador. Su saldo varía constantemente y su política exige remesar el total recaudado al banco al final de cada jornada.\n"
        "• Cajas Chicas Operativas (CAJA-CHIC-01 Administración, CAJA-CHIC-02 Planta): Fondos fijos asignados a un custodio responsable para gastos menores de contado donde no aplica orden de compra."
    )

    p_arq_title = doc.add_paragraph()
    p_arq_title.paragraph_format.space_before = Pt(8)
    p_arq_title.add_run("Protocolo de Arqueo Físico de Caja Paso a Paso:").bold = True

    steps2 = [
        ("Paso 1: Apertura del Acta de Arqueo: ", "En la pestaña 'Cajas & Fondos Fijos', ubicar la tarjeta de la caja a auditar y hacer clic en 'Arqueo Físico'. Se abre el formulario 'Acta de Arqueo Físico de Caja'."),
        ("Paso 2: Conteo Físico de Efectivo: ", "Contar la totalidad de billetes y monedas en presencia del custodio e ingresar el importe en el campo 'Efectivo Físico Contado ($)'."),
        ("Paso 3: Verificación de Comprobantes y Vales: ", "Sumar los comprobantes tributarios originales y vales provisionales vigentes no liquidados e ingresar el importe en 'Comprobantes / Facturas ($)'."),
        ("Paso 4: Validación del Dictamen de Cuadre: ", "El previsualizador en vivo calcula la diferencia:\n"
         "  - Delta = $0.00: Dictamen '✓ Cuadrada' (Etiqueta Verde).\n"
         "  - Delta > +0.05: Dictamen '▲ Sobrante' (Etiqueta Azul).\n"
         "  - Delta < -0.05: Dictamen '▼ Faltante' (Etiqueta Roja)."),
        ("Paso 5: Certificación y Sellado: ", "Ingresar notas de auditoría y presionar 'Confirmar y Sellar Arqueo'. Se genera el folio inmutable ARQ-CAJA-XXXX y se indexa en la bitácora de auditoría.")
    ]
    for s_title, s_desc in steps2:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(s_title)
        rt.bold = True
        bp.add_run(s_desc)

    p_rep_title = doc.add_paragraph()
    p_rep_title.paragraph_format.space_before = Pt(8)
    p_rep_title.add_run("Protocolo de Reposición de Fondo Fijo (Reembolso de Caja Chica):").bold = True

    p_rep_desc = doc.add_paragraph()
    p_rep_desc.add_run(
        "Cuando el efectivo disponible desciende por debajo del umbral de seguridad (ej. 70% consumido), el custodio solicita el reembolso:\n"
        "1. Hacer clic en el botón naranja 'Reponer Fondo' en la tarjeta de la caja.\n"
        "2. El sistema calcula automáticamente el monto exacto a reponer (Fondo Autorizado - Saldo Actual).\n"
        "3. Se confirma la dispersión con cargo a la cuenta bancaria operativa (ej. BCO-BBVA-01).\n"
        "4. Efectos automáticos: Se debita la cuenta bancaria, el efectivo de la caja chica vuelve al 100%, los comprobantes por rendir pasan a $0.00 USD y se genera la Póliza Contable de Egreso cargando a gastos menores."
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # SECCIÓN 6: PROCEDIMIENTO DETALLADO N° 3
    # -------------------------------------------------------------
    h6 = doc.add_heading(level=1)
    r6 = h6.add_run("6. Procedimiento Operativo Detallado N° 3:\nConciliación Bancaria Automática, Identificación de Partidas en Tránsito y Cierre con Sello Criptográfico Inmutable (SHA-256)")
    r6.font.name = "Arial"
    r6.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "LA ECUACIÓN CANÓNICA DE CUADRE BANCARIO",
                "Saldo según Libros ERP + Cheques Flotantes (No cobrados) - Depósitos en Tránsito (En compensación) = Saldo según Extracto Bancario\n\n"
                "Diferencia de Cuadre (Delta) = Saldo Conciliado - Saldo según Libros = $0.00 USD (Cuadre 100%)",
                bg_hex="EEF2FF", border_hex="4F46E5")

    p_rec_types = doc.add_paragraph()
    p_rec_types.add_run("Clasificación de Partidas Conciliatorias en NyTEX:\n").bold = True
    p_rec_types.add_run(
        "• Depósitos en Tránsito: Remesas registradas en NyTEX que tardan 24 a 48 hrs en acreditarse en el banco por compensación.\n"
        "• Cheques Flotantes: Cheques emitidos a proveedores en [9] CxP que aún no han sido presentados al cobro en ventanilla.\n"
        "• Notas de Débito Bancarias: Cargos directos efectuados por el banco (comisiones, token, chequeras) que deben contabilizarse en Tesorería.\n"
        "• Notas de Crédito Bancarias: Abonos directos del banco (intereses ganados o transferencias no identificadas)."
    )

    p_rec_steps = doc.add_paragraph()
    p_rec_steps.paragraph_format.space_before = Pt(8)
    p_rec_steps.add_run("Paso a Paso para Ejecutar la Conciliación Bancaria Mensual:").bold = True

    steps3 = [
        ("Paso 1: Selección de Banco y Período: ", "En la pestaña 'Conciliación Bancaria Mensual', seleccionar la cuenta bancaria (ej. BCO-BBVA-01) y el mes contable (ej. Octubre 2026)."),
        ("Paso 2: Cotejo Bidireccional de Movimientos (Punteo): ", "Con el extracto oficial del banco en mano, ubicar cada movimiento en la tabla de partidas conciliatorias de NyTEX. Al hacer clic en el botón de estado, conmute de '⏳ Pendiente' a '✓ Conciliado'."),
        ("Paso 3: Verificación de la Diferencia Cero: ", "Una vez punteadas todas las partidas reales del mes, la tarjeta '3. Diferencia de Cuadre' debe mostrar exactamente $0.00 USD (Tarjeta Verde: '✓ Conciliación Cuadrada 100%')."),
        ("Paso 4: Emisión del Acta y Sellado SHA-256: ", "Presionar el botón morado '📜 Emitir Acta de Conciliación Firmada'. El sistema genera el Sello Criptográfico Inmutable (SHA-256) combinando banco, período, saldo y fecha/hora, bloqueando el período ante cualquier intento de edición retroactiva.")
    ]
    for s_title, s_desc in steps3:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(s_title)
        rt.bold = True
        bp.add_run(s_desc)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # -------------------------------------------------------------
    # SECCIÓN 7: PROCEDIMIENTO DETALLADO N° 4
    # -------------------------------------------------------------
    h7 = doc.add_heading(level=1)
    r7 = h7.add_run("7. Procedimiento Operativo Detallado N° 4:\nCierres Diarios y Periódicos, Gobernanza Financiera, Segregación de Funciones y Bitácora Inmutable")
    r7.font.name = "Arial"
    r7.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "SEGREGACIÓN DE FUNCIONES (SoD) Y AUDITORÍA INMUTABLE",
                "Quien cobra no autoriza dispersiones de pago; quien recibe mercancía física en bodega no aprueba facturas de proveedores; "
                "y quien custodia los fondos no puede alterar los registros contables.\n\n"
                "Cada cierre operativo genera una huella digital SHA-256 y un evento en la Bitácora Inmutable (AuditLog) "
                "con sello de tiempo, usuario responsable y dirección IP de origen.",
                bg_hex="FAF5FF", border_hex="9333EA")

    p_cierres_desc = doc.add_paragraph()
    p_cierres_desc.add_run("Los 4 Protocolos de Cierre Operativo en NyTEX:\n").bold = True

    cierres_list = [
        ("1. Cierre Diario de Cobranza (CLR-COB-XXXX): ", "Auditoría de todos los recibos de cobro emitidos en el día por [8] CxC contra depósitos bancarios reales acreditados."),
        ("2. Cierre Diario de Pagos a Proveedores (CLR-PAG-XXXX): ", "Auditoría de todas las transferencias emitidas por [9] CxP, validando que cuenten con su factura fiscal liquidada y retenciones tributarias aplicadas."),
        ("3. Cierre Periódico de Compras & Three-Way Match (CLR-COM-XXXX): ", "Cotejo tripartito: Orden de Compra (PO) == Entrada de Almacén (WMS) == Factura Fiscal (CxP). Evita pagos indebidos y pasivos ocultos."),
        ("4. Cierre de Caja General y Remesa Bancaria (CLR-CAJ-XXXX): ", "Arqueo de mostrador al final del día, deducción del fondo de cambio base y emisión de la boleta de remesa bancaria para depósito de valores.")
    ]
    for c_title, c_desc in cierres_list:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(c_title)
        rt.bold = True
        bp.add_run(c_desc)

    doc.add_page_break()

    # -------------------------------------------------------------
    # SECCIÓN 8: PROCEDIMIENTO DETALLADO N° 5 (FLUJO PROYECTADO CFO & CAPEX)
    # -------------------------------------------------------------
    h7b = doc.add_heading(level=1)
    r7b = h7b.add_run("8. Procedimiento Operativo Detallado N° 5:\nFlujo de Efectivo Proyectado Corporativo (CFO Multi-Año) & Simulador de Inversiones CAPEX")
    r7b.font.name = "Arial"
    r7b.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "PROYECCIÓN DE LIQUIDEZ Y PRUEBA DE ESTRÉS ANTES DE INVERTIR (ESTÁNDAR NIC 7 / CFO)",
                "La 5.ª pestaña '📈 Flujo de Efectivo Proyectado (CFO)' consolida automáticamente en una cascada mensual (1 a 5 años / hasta 60 meses) el Saldo Inicial Real en Bancos + Cajas, cobranza real CxC [8], ventas y financiamiento proyectados, costos directos (COGS), Nómina y Cargas Patronales [14], Presupuestos por Departamento [27], CxP [9], impuestos, cuotas de préstamos e inversiones CAPEX.\n\n"
                "También puede abrirse directamente desde Administración [27] → botón verde '📈 Flujo Corporativo & Bancos [10] ➔' (/app/tesoreria?tab=flujo).",
                bg_hex="EEF2FF", border_hex="4F46E5")

    cf_steps = [
        ("Paso 1: Parámetros de Horizonte y Fuentes ERP en Vivo: ", "Definir Año Inicial, Horizonte (1 a 5 años), Colchón Mínimo en Bancos ($ USD) y activar/desactivar las fuentes automáticas del ERP: CxC [8] / CxP [9], Nómina [14] y Presupuestos por Departamento [27]."),
        ("Paso 2: Simulador Instantáneo de Inversión (¿Alcanza el Efectivo?): ", "En el recuadro '🧪 Simulador Instantáneo de Inversión', escribir el proyecto (ej. Maquinaria o Nueva Sucursal), el Monto ($ USD) y el Mes/Año en el calendario. El sistema recalcula al instante el Saldo en Bancos ANTES, el Saldo DESPUÉS, el Saldo Mínimo Posterior y emite el dictamen: '✅ SÍ ALCANZA EL EFECTIVO', '⚠️ ALCANZA BAJO COLCHÓN' o '🔴 NO ALCANZA (Faltan $X)' con sugerencia de línea de crédito."),
        ("Paso 3: Incorporación de Partidas e Inversiones Oficiales: ", "Presionar '💾 Guardar en Flujo Oficial' o usar '💎 + Programar Inversión (CAPEX)' / '+ Nueva Partida' para registrar ingresos, costos, gastos, pasivos, cuotas de deuda o financiamiento indicando frecuencia (Único, Mensual, Trimestral, Semestral, Anual), mes/año de inicio y fin, y % de incremento anual."),
        ("Paso 4: Comparación de Escenarios, Gráfica y Exportación: ", "Revisar la gráfica mensual de evolución bancaria, alternar entre cada año y '📊 Resumen Multi-Año', usar los interruptores '● ON / ○ OFF' en la tabla de partidas para comparar escenarios sin borrar registros y descargar el estado completo con '📥 Exportar Excel (CSV)'.")
    ]
    for cft, cfd in cf_steps:
        bp = doc.add_paragraph(style='List Bullet')
        rt = bp.add_run(cft)
        rt.bold = True
        bp.add_run(cfd)

    doc.add_page_break()

    # -------------------------------------------------------------
    # SECCIÓN 9: MATRIZ DE INTEGRACIÓN CONTABLE
    # -------------------------------------------------------------
    h8 = doc.add_heading(level=1)
    r8 = h8.add_run("9. Matriz de Disparo e Impacto Automático en el Módulo [12] Contabilidad Central")
    r8.font.name = "Arial"
    r8.font.color.rgb = RGBColor(10, 37, 64)

    p_mat_desc = doc.add_paragraph()
    p_mat_desc.add_run("Toda transacción operada en el Módulo [10] repercute automáticamente en la contabilidad general en partida doble estricta:")

    tbl_pol = doc.add_table(rows=1, cols=4)
    col_w_pol = [2.2, 2.0, 1.8, 1.0]
    headers_pol = ["Evento en Tesorería [10]", "Cargo (Debe)", "Abono (Haber)", "Tipo Póliza"]
    data_pol = [
        ["Alta de Cuenta con Saldo Inicial (Corriente/Ahorros/Plazo Fijo/Caja)", "1101-01/03/04/05-xx Subcuenta Bancaria", "3101-01 Capital Social / Saldo Inicial", "Ingreso (Apertura)"],
        ["⇄ Traspaso entre Cuentas (Corriente/Ahorros/Plazo Fijo/Caja)", "1101-xx-xx Cuenta Contable Destino", "1101-xx-xx Cuenta Contable Origen", "Diario (Traspaso)"],
        ["📈 Acreditación de Intereses (Ahorros / Plazo Fijo)", "1101-03/04-xx Ahorros o Plazo Fijo", "4102-01 Otros Ingresos Financieros", "Ingreso"],
        ["Ingreso por Cobro CxC [8]", "1101-01-xx Subcuenta Bancaria Real", "1105-01 Clientes Nacionales (CxC)", "Ingreso"],
        ["Egreso por Pago Proveedor CxP [9]", "2101-01 Proveedores Nacionales (CxP)", "1101-01-xx Subcuenta Bancaria Real", "Egreso"],
        ["Egreso por Gastos / Comisiones", "6102-01 Gastos Administrativos / Bancarios", "1101-xx-xx Subcuenta Bancaria Real", "Egreso"],
        ["Reposición de Caja Chica", "6102-05 Gastos Menores Comprobados", "1101-xx-xx Subcuenta Bancaria Real", "Egreso"],
        ["Póliza Manual en Contabilidad [12] (sobre cuenta 1101-*)", "Reflejo inverso automático en Tesorería", "Actualiza saldo y Libro Mayor de Bancos", "Bidireccional"]
    ]
    style_table(tbl_pol, col_w_pol, headers_pol, data_pol)
    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # -------------------------------------------------------------
    # SECCIÓN 10: BUENAS PRÁCTICAS Y POLÍTICAS
    # -------------------------------------------------------------
    h9 = doc.add_heading(level=1)
    r9 = h9.add_run("10. Buenas Prácticas, Políticas Obligatorias y Protocolos de Auditoría Interna")
    r9.font.name = "Arial"
    r9.font.color.rgb = RGBColor(10, 37, 64)

    add_callout(doc, "POLÍTICAS DE CONTROL INTERNO FINANCIERO OBLIGATORIAS",
                "1. Prohibición de Sobregiros no Autorizados: Ningún egreso bancario debe ejecutarse sin contar con disponibilidad líquida comprobada.\n"
                "2. Conservación de Soportes Digitales: Todo movimiento debe respaldarse con el archivo PDF o boleta física emitida por el banco.\n"
                "3. Plazo Máximo de Vales de Caja: Los vales provisionales de caja chica deben liquidarse en un plazo máximo de 48 horas hábiles.\n"
                "4. Candado de Cierre Mensual: El Módulo [12] Contabilidad Central no cerrará el período si existen cuentas bancarias sin conciliar o arqueos pendientes.",
                bg_hex="FFF1F2", border_hex="E11D48")

    # Guardar documento
    out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), r"Manuales de usuarios NyTEX\Fase 3 Advanced\Modulo 10 NyTEX Dirección de Finanzas & Tesorería")
    os.makedirs(out_dir, exist_ok=True)
    
    file_docx1 = os.path.join(out_dir, "NyTEX_Modulo_10_Manual_Direccion_de_Finanzas_y_Tesoreria.docx")
    file_docx2 = os.path.join(out_dir, "Módulo 10 NyTEX Dirección de Finanzas & Tesorería - Manual de usuario.docx")
    
    doc.save(file_docx1)
    print(f"✅ Archivo DOCX generado con éxito: {file_docx1}")
    
    try:
        doc.save(file_docx2)
        print(f"✅ Copia DOCX guardada: {file_docx2}")
    except Exception as e:
        print(f"⚠️ Nota sobre segunda copia: {e}")

if __name__ == "__main__":
    build_document()
