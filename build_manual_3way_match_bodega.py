# -*- coding: utf-8 -*-
"""
Generador del Manual Oficial de Usuario en formato Word (.docx):
Flujo de Control de Recepción Física en Bodega (OC-PO & DTE) y Diferencias vs. Factura (3-Way Match)
ERP NyTEX — Módulos [3] Inventario & Kardex, [4] Compras, [9] Cuentas por Pagar y [12] Contabilidad Central
"""

import os
import sys

sys.stdout.reconfigure(encoding='utf-8')
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls


def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)


def set_cell_margins(cell, top=100, bottom=100, left=140, right=140):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>'
        f'<w:top w:w="{top}" w:type="dxa"/>'
        f'<w:bottom w:w="{bottom}" w:type="dxa"/>'
        f'<w:left w:w="{left}" w:type="dxa"/>'
        f'<w:right w:w="{right}" w:type="dxa"/>'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)


def set_table_borders(table, color="CBD5E1"):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:left w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="{color}"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)


def add_heading_1(doc, text):
    h = doc.add_heading(level=1)
    h.paragraph_format.space_before = Pt(16)
    h.paragraph_format.space_after = Pt(6)
    h.paragraph_format.keep_with_next = True
    r = h.add_run(text)
    r.font.name = "Arial"
    r.font.size = Pt(15)
    r.font.bold = True
    r.font.color.rgb = RGBColor(10, 37, 64)  # #0A2540
    return h


def add_heading_2(doc, text):
    h = doc.add_heading(level=2)
    h.paragraph_format.space_before = Pt(12)
    h.paragraph_format.space_after = Pt(4)
    h.paragraph_format.keep_with_next = True
    r = h.add_run(text)
    r.font.name = "Arial"
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = RGBColor(0, 110, 173)  # #006EAD
    return h


def add_heading_3(doc, text):
    h = doc.add_heading(level=3)
    h.paragraph_format.space_before = Pt(8)
    h.paragraph_format.space_after = Pt(3)
    h.paragraph_format.keep_with_next = True
    r = h.add_run(text)
    r.font.name = "Arial"
    r.font.size = Pt(10.5)
    r.font.bold = True
    r.font.color.rgb = RGBColor(15, 23, 42)
    return h


def add_body_p(doc, text, bold_prefix=None, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        rb = p.add_run(bold_prefix)
        rb.bold = True
        rb.font.name = "Arial"
        rb.font.size = Pt(9.5)
        rb.font.color.rgb = RGBColor(10, 37, 64)
    r = p.add_run(text)
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.font.color.rgb = RGBColor(30, 41, 59)
    return p


def add_bullet(doc, bold_prefix, text):
    bp = doc.add_paragraph(style='List Bullet')
    bp.paragraph_format.space_before = Pt(1)
    bp.paragraph_format.space_after = Pt(4)
    bp.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        rt = bp.add_run(bold_prefix)
        rt.bold = True
        rt.font.name = "Arial"
        rt.font.size = Pt(9.5)
        rt.font.color.rgb = RGBColor(10, 37, 64)
    rd = bp.add_run(text)
    rd.font.name = "Arial"
    rd.font.size = Pt(9.5)
    rd.font.color.rgb = RGBColor(30, 41, 59)
    return bp


def add_numbered_step(doc, step_num, title, desc):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.2)
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.15
    r_num = p.add_run(f"Paso {step_num} — {title}: ")
    r_num.bold = True
    r_num.font.name = "Arial"
    r_num.font.size = Pt(9.5)
    r_num.font.color.rgb = RGBColor(0, 110, 173)
    r_desc = p.add_run(desc)
    r_desc.font.name = "Arial"
    r_desc.font.size = Pt(9.5)
    r_desc.font.color.rgb = RGBColor(30, 41, 59)
    return p


def add_callout(doc, title, text, bg_hex="F0FDF4", border_hex="10B981"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.8)
    set_cell_background(cell, bg_hex)
    set_cell_margins(cell, top=130, bottom=130, left=190, right=190)

    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:left w:val="single" w:sz="24" w:space="0" w:color="{border_hex}"/>'
        f'<w:top w:val="none"/><w:right w:val="none"/><w:bottom w:val="none"/>'
        f'</w:tcBorders>'
    )
    tcPr.append(borders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    run_title = p.add_run(f"{title}\n")
    run_title.bold = True
    run_title.font.name = "Arial"
    run_title.font.size = Pt(10)
    run_title.font.color.rgb = RGBColor.from_string(border_hex)

    run_text = p.add_run(text)
    run_text.font.name = "Arial"
    run_text.font.size = Pt(9.2)
    run_text.font.color.rgb = RGBColor(30, 41, 59)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(6)


def style_table(table, col_widths, headers, data, align_rights=None, header_bg="0A2540"):
    if align_rights is None:
        align_rights = []
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table)

    # Header row
    hdr_cells = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr_cells[i].text = h
        set_cell_background(hdr_cells[i], header_bg)
        set_cell_margins(hdr_cells[i], top=110, bottom=110, left=120, right=120)
        p = hdr_cells[i].paragraphs[0]
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        if i in align_rights:
            p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        for r in p.runs:
            r.font.name = "Arial"
            r.font.size = Pt(8.8)
            r.font.bold = True
            r.font.color.rgb = RGBColor(255, 255, 255)

    # Data rows
    for r_idx, row_data in enumerate(data):
        row_cells = table.add_row().cells
        is_total = str(row_data[0]).startswith("TOTAL") or str(row_data[0]).startswith("SALDO")
        bg_color = "E0F2FE" if is_total else ("F8FAFC" if r_idx % 2 == 1 else "FFFFFF")
        for c_idx, val in enumerate(row_data):
            row_cells[c_idx].text = str(val)
            set_cell_background(row_cells[c_idx], bg_color)
            set_cell_margins(row_cells[c_idx], top=85, bottom=85, left=120, right=120)
            p = row_cells[c_idx].paragraphs[0]
            p.paragraph_format.space_before = Pt(1.5)
            p.paragraph_format.space_after = Pt(1.5)
            if c_idx in align_rights:
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            for r in p.runs:
                r.font.name = "Arial"
                r.font.size = Pt(8.5)
                if is_total or c_idx == 0:
                    r.font.bold = is_total
                r.font.color.rgb = RGBColor(10, 37, 64) if is_total else RGBColor(30, 41, 59)

    for row in table.rows:
        for idx, width in enumerate(col_widths):
            row.cells[idx].width = Inches(width)

    sp = table._parent.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(6)


def build_document():
    doc = docx.Document()

    # Configuración de página y márgenes
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.85)
        section.right_margin = Inches(0.85)

        header = section.header
        hp = header.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        hrun = hp.add_run(
            "ERP NyTEX — Control de Diferencias Bodega vs. Factura (3-Way Match) | Manual de Usuario Oficial"
        )
        hrun.font.name = "Arial"
        hrun.font.size = Pt(8)
        hrun.font.color.rgb = RGBColor(140, 140, 140)

        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        frun = fp.add_run(
            "Manual Operativo Estándar (SOP) • ERP NyTEX Versión 4.0 • Consultores NyT S.A. de C.V."
        )
        frun.font.name = "Arial"
        frun.font.size = Pt(8)
        frun.font.color.rgb = RGBColor(140, 140, 140)

    # =========================================================================
    # PORTADA
    # =========================================================================
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(36)
    title_p.paragraph_format.space_after = Pt(6)
    r_tag = title_p.add_run("ERP NyTEX • CIRCUITO PROCURE-TO-PAY (P2P) & RECORD-TO-REPORT (R2R)\n")
    r_tag.font.name = "Arial"
    r_tag.font.size = Pt(10.5)
    r_tag.font.bold = True
    r_tag.font.color.rgb = RGBColor(0, 110, 173)

    r_title = title_p.add_run(
        "Manual de Usuario:\nControl de Diferencias en Recepción de Bodega vs. Factura (3-Way Match)"
    )
    r_title.font.name = "Arial"
    r_title.font.size = Pt(22)
    r_title.font.bold = True
    r_title.font.color.rgb = RGBColor(10, 37, 64)

    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_after = Pt(22)
    r_sub = sub_p.add_run(
        "Guía Operativa Paso a Paso para Recepción Física en Bodega [3] de Órdenes de Compra (OC-PO) en 2 Pasos "
        "y Facturas DTE del Buzón Compartido ([4] Compras ↔ [12] Contabilidad), Cuenta Puente 1104-09, "
        "Retención Automática en CxP [9], Entregas Complementarias y Cierre con Nota de Crédito (DTE-05)"
    )
    r_sub.font.name = "Arial"
    r_sub.font.size = Pt(12)
    r_sub.font.color.rgb = RGBColor(100, 116, 139)

    add_callout(
        doc,
        "FICHA TÉCNICA DEL PROCEDIMIENTO",
        "• Sistema: ERP NyTEX Versión 4.0 (Módulos Integrados en Tiempo Real con Numeración Unificada)\n"
        "• Módulos Interconectados: [3] Inventario & Kardex (CPP), [4] Compras & Abastecimiento (OC-PO y Buzón DTE), [9] Cuentas por Pagar (CxP) y [12] Contabilidad Central (Buzón Fiscal DTE)\n"
        "• Flujos Cubiertos: (A) Recepción en 2 Pasos de Órdenes de Compra (OC-PO) con Segregación de Funciones, y (B) Recepción y 3-Way Match de Facturas DTE-01/03/05/06\n"
        "• Cuenta Contable Puente (Faltantes DTE): 1104-09 — Reclamos a Proveedores / Mercadería Faltante en Tránsito\n"
        "• Normativa Fiscal Aplicable: DTE El Salvador (DTE-01, DTE-03, DTE-05, DTE-06), Declaración F-07 y Art. 142-A Código Tributario (Valuación CPP)\n"
        "• Usuarios Destinatarios: Jefatura de Bodega, Auxiliares de Almacén, Compras, Contabilidad, Cuentas por Pagar y Tesorería\n"
        "• Edición / Fecha: Diciembre 2026 • Consultores NyT S.A. de C.V.",
        bg_hex="F0F9FF",
        border_hex="0284C7",
    )

    add_callout(
        doc,
        "PROPÓSITO CLAVE DEL CONTROL DE RECEPCIÓN FÍSICA Y 3-WAY MATCH",
        "Garantizar que (1) ninguna Orden de Compra (OC-PO) afecte inventario, CxP ni contabilidad sin conteo físico previo en [3] Bodega, "
        "(2) al Kardex [3] solo entren las unidades realmente recibidas con CPP exacto, "
        "(3) en facturas DTE la contabilidad del inventario (Cuenta 1105) cuadre al centavo con el Kardex mediante la cuenta puente 1104-09 sin alterar el F-07, "
        "(4) Cuentas por Pagar [9] retenga automáticamente el valor del faltante (con IVA), y "
        "(5) el Buzón DTE compartido ([4] Compras ↔ [12] Contabilidad) bloquee cualquier intento de duplicidad (HTTP 409) o doble facturación de una OC.",
        bg_hex="F0FDF4",
        border_hex="10B981",
    )

    doc.add_page_break()

    # =========================================================================
    # TABLA DE CONTENIDOS
    # =========================================================================
    add_heading_1(doc, "Índice de Contenido")

    toc_items = [
        "1. Introducción, Segregación de Funciones y Objetivo del Control 3-Way Match en NyTEX",
        "2. Mapa del Flujo Completo: Circuito OC-PO en 2 Pasos, Circuito DTE y Estados de Recepción",
        "3. Rutas de Acceso (3 Módulos Sincronizados) y Componentes de la Pantalla 'Bodega & Kardex'",
        "4. Fase 1: Origen de la Recepción — Buzón Fiscal DTE Compartido ([4] ↔ [12]) y Envío de OC-PO desde [4] Compras",
        "5. Fase 2: Conteo Físico y Registro de Faltante / Backorder en Bodega [3] (Paso a Paso)",
        "6. Fase 3: Acciones Automáticas del Sistema (Kardex [3], Contabilidad [12] / 1104-09 y CxP [9])",
        "7. Fase 4: Resolución de Faltantes — Entregas Pendientes, Nota de Crédito DTE-05 y Cierre Parcial de OC",
        "8. Caso Práctico Numérico Completo (Asientos Contables, Kardex y CxP al Centavo)",
        "9. Manejo de Otros Escenarios: Sobrantes, Devoluciones Posteriores, Ajustes de Precio y Rechazo de OC",
        "10. Matriz de Responsabilidades (RACI), Bitácora de Auditoría y Políticas Obligatorias",
        "11. Preguntas Frecuentes y Resolución de Problemas Comunes",
    ]
    for item in toc_items:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(3)
        r = p.add_run(item)
        r.font.name = "Arial"
        r.font.size = Pt(10)
        r.font.bold = True
        r.font.color.rgb = RGBColor(30, 41, 59)

    doc.add_page_break()

    # =========================================================================
    # SECCIÓN 1: INTRODUCCIÓN Y OBJETIVO
    # =========================================================================
    add_heading_1(doc, "1. Introducción, Segregación de Funciones y Objetivo del Control 3-Way Match")

    add_body_p(
        doc,
        "En la operación diaria de compras y abastecimiento intervienen dos flujos principales que convergen en la recepción física de bodega: "
        "(1) Órdenes de Compra (OC-PO) emitidas en [4] Compras y enviadas a validación física en [3] Inventario / Bodega antes de afectar stock, CxP o contabilidad; "
        "y (2) facturas electrónicas (DTE-03 Comprobante de Crédito Fiscal o DTE-01 Factura) recibidas en el Buzón Fiscal compartido entre [4] Compras y [12] Contabilidad, "
        "donde al abrir el camión en bodega puede faltar parte de la mercadería facturada."
    )
    add_body_p(
        doc,
        "Si el sistema ingresara al Kardex unidades no contadas, se generaría inventario fantasma; si alterara la póliza original de un DTE, "
        "se rompería la conciliación fiscal frente al Ministerio de Hacienda (Declaración F-07). El motor de Recepción Física y Control Automático de Diferencias "
        "(3-Way Match) de ERP NyTEX integra en tiempo real [4] Compras, [3] Inventario / Bodega, [9] Cuentas por Pagar y [12] Contabilidad Central."
    )

    add_bullet(doc, "Segregación de Funciones en OC-PO ([4] Compras → [3] Bodega): ", "Cuando Compras pulsa '📤 Enviar a Bodega (Validación Física)', la PO pasa a 'En Validación Bodega' con CERO impacto prematuro en stock, CxP ni Contabilidad. Solo cuando [3] Bodega cuenta y confirma, se ingresan al Kardex, se provisiona CxP [9] y se genera la póliza [12] por las unidades realmente recibidas.")
    add_bullet(doc, "Integridad Física (Kardex [3]): ", "Solo ingresan al stock físico las unidades efectivamente contadas y convertidas según su factor de empaque, recalculando el Costo Promedio Ponderado (CPP) de acuerdo con el Art. 142-A del Código Tributario.")
    add_bullet(doc, "Cuadre Contable Automático en DTE (Cuenta 1104-09): ", "En facturas DTE con faltante, el costo neto faltante se reclasifica instantáneamente desde Inventario (1105-xx) hacia la cuenta puente 1104-09 (Reclamos a Proveedores / Mercadería Faltante en Tránsito), logrando que Inventario Contable === Kardex Físico al centavo.")
    add_bullet(doc, "Blindaje Financiero (CxP [9]) y Anti-Duplicidad: ", "En faltantes DTE, CxP cambia a 'En Disputa / Faltante' bloqueando el pago del faltante con IVA; además, el Buzón DTE compartido valida estrictamente UUID, Número de Control, CxP, Pólizas y cruce contra OC ya facturadas (HTTP 409 / Cuarentena).")
    add_bullet(doc, "Intangibilidad Fiscal (F-07): ", "El JSON del DTE original y su IVA Crédito Fiscal acreditable permanecen intactos hasta recibir la DTE-05 oficial del proveedor.")

    # =========================================================================
    # SECCIÓN 2: MAPA DEL FLUJO Y ESTADOS
    # =========================================================================
    add_heading_1(doc, "2. Mapa del Flujo Completo y Estados de la Recepción")

    add_body_p(
        doc,
        "Tanto las Órdenes de Compra enviadas a bodega (REC-PO-...) como las facturas electrónicas de mercadería (REC-DTE-...) "
        "comparten una misma consola auditada en [3] Inventario / Bodega y atraviesan estados claramente identificables:"
    )

    tbl_states = doc.add_table(rows=1, cols=4)
    style_table(
        tbl_states,
        [1.55, 1.45, 2.25, 1.55],
        ["Estado Recepción", "Color / Señal UI", "Significado Operativo y Contable", "Acción Siguiente"],
        [
            ["Pendiente Bodega", "Ámbar (parpadeante)", "OC-PO en 'En Validación Bodega' (0 impacto previo en stock/CxP/contab.) O DTE contabilizado al 100% en [12] y CxP [9]. Esperando conteo físico.", "Confirmar Bodega & Kardex (u Omitir / Rechazar en Bodega)."],
            ["Parcial (Con Faltante)", "Rojo / Rosa (alerta)", "Recibido < Pedido/Facturado. Solo entró lo recibido al Kardex [3]. En OC-PO: CxP/Póliza solo por lo recibido (backorder). En DTE: faltante en 1104-09 y CxP 'En Disputa'.", "Recibir Faltante Pendiente, Cerrar con DTE-05 (si es DTE) o Cerrar Saldo Faltante OC (si es OC-PO)."],
            ["Aplicado a Kardex", "Verde Esmeralda", "100% cuadrado. Inventario [3] (CPP), Contabilidad [12] (cuenta 1104-09 en $0.00 si aplicó) y CxP [9] completamente conciliados y liberados.", "Ciclo cerrado (auditable en Kardex y Libro Diario)."],
            ["Omitido / Rechazado", "Gris Pizarra", "Servicio no inventariable, DTE-05 vinculada a cierre de faltante, o recepción OC-PO rechazada en Bodega (devuelve la PO a 'Aprobada' en [4] Compras).", "Ninguna (o reenviar desde [4] Compras si fue rechazo de OC)."],
        ],
    )

    add_callout(
        doc,
        "SECUENCIA VISUAL DEL PROCESO (DOS CIRCUITOS INTEGRADOS EN BODEGA [3])",
        "═══ CIRCUITO 1: ORDEN DE COMPRA (OC-PO) EN 2 PASOS (SEGREGACIÓN ESTRICTA) ═══\n"
        "[4] Compras emite PO (con condición Crédito/Contado editable) → Pulsa '📤 Enviar a Bodega (Validación Física)' → Estado 'Pendiente Recepción Bodega' (0 stock / 0 CxP / 0 Póliza)\n"
        "      ▼\n"
        "[3] Bodega abre '📦 RECEPCIONES BODEGA (OC & DTE)' → Ve la tarjeta OC resaltada en primer lugar (PASO 1 DE 2, filtro de origen OC-PO / DTE) → Pulsa '📦 Validar Conteo Físico OC' → Cuenta físicamente, marca la casilla obligatoria de verificación física (PASO 2 DE 2) y confirma:\n"
        "    • Si Recibido == Pedido: Kardex [3] + Póliza Diario [12] (2101-01-XX) + CxP [9] PENDIENTE DE PAGO ('Al Corriente' si Crédito o 'Por Vencer / Contado Pago Inmediato' si Contado) → Comprobante verde con acceso a CxP [9] → PO 'Recibida en Almacén'\n"
        "    • Si Recibido < Pedido: Kardex [3] + CxP [9] pendiente + Póliza Diario [12] SOLO por lo recibido → PO 'Recibida Parcial (Con Faltante)'\n"
        "      → Resolución posterior: '📥 Recibir Faltante Pendiente' (ingreso + póliza complementaria + ajuste CxP) O '🚫 Cerrar Saldo Faltante OC'\n"
        "    • Pago Real en [9] CxP / [10] Tesorería: Solo al pulsar '💳 Programar Pago' en CxP [9] se descuenta el banco real en Tesorería [10] y se emite Póliza de Egreso debitando la misma subcuenta 2101-01-XX (nunca auto-liquidada por Bodega).\n"
        "    • Si Bodega rechaza/omite: PO regresa limpiamente a 'Aprobada' en [4] Compras sin alterar stock ni finanzas.\n\n"
        "═══ CIRCUITO 2: FACTURA DTE DEL BUZÓN COMPARTIDO ([4] COMPRAS ↔ [12] CONTABILIDAD) ═══\n"
        "[FASE 1] Llega DTE-03/01 al Buzón Compartido (IMAP o carga JSON/PDF, anti-duplicidad HTTP 409) → Contabiliza 100% + Crea CxP [9] + Encola 'Pendiente Bodega'\n"
        "      ▼\n"
        "[FASE 2] Bodega [3] cuenta físicamente y digita 'Cant. Física Recibida' < 'Facturado DTE' → Clic en Confirmar\n"
        "      ▼\n"
        "[FASE 3] Motor 3-Way Match: Kardex (+recibido) + Póliza DEBE 1104-09 / HABER 1105-xx + CxP 'En Disputa / Faltante' (🔒 Retenido con IVA)\n"
        "      ▼\n"
        "[FASE 4] Resolución: CAMINO A ('Recibir Faltante Pendiente') O CAMINO B ('Cerrar con Nota de Crédito DTE-05', sin rebaja doble en Kardex)",
        bg_hex="EFF6FF",
        border_hex="2563EB",
    )

    # =========================================================================
    # SECCIÓN 3: RUTAS DE ACCESO Y PANTALLA
    # =========================================================================
    add_heading_1(doc, "3. Rutas de Acceso (3 Módulos Sincronizados) y Pantalla 'Bodega & Kardex'")

    add_body_p(doc, "El personal autorizado dispone de tres accesos directos sincronizados en tiempo real (vía BroadcastChannel) a la bandeja de recepciones y Buzón DTE:")
    add_bullet(doc, "Acceso 1 — Desde Inventario & Control de Stock [3] (Operación de Bodega): ", "Menú Principal ➔ Módulo [3] Inventario ➔ Banner de alerta ámbar superior (visible automáticamente cuando hay OCs o DTEs pendientes) o botón superior '📦 RECEPCIONES BODEGA (OC & DTE)', cuyo contador suma recepciones Pendientes de Bodega + Parciales con Faltante.")
    add_bullet(doc, "Acceso 2 — Desde Compras & Abastecimiento [4] (Buzón DTE Compartido y Seguimiento OC): ", "Menú Principal ➔ Módulo [4] Compras ➔ Pestaña '📥 Buzón DTE Correo (Proveedores)' ➔ Sub-pestaña '📦 Bodega & Kardex' (o en la pestaña '🛒 Órdenes de Compra (PO)' mediante el botón '📤 Enviar a Bodega (Validación Física)' y el enlace '📦 En Bodega [3]').")
    add_bullet(doc, "Acceso 3 — Desde Contabilidad Central [12] (Auditoría Fiscal y 1104-09): ", "Menú Principal ➔ Módulo [12] Contabilidad Central ➔ Pestaña 'Buzón Fiscal DTE' ➔ Sub-pestaña '📦 Bodega & Kardex' (o botón directo '📦 Confirmar Bodega' / '⚠️ Faltante Bodega' en la fila del documento).")

    add_heading_2(doc, "3.1 Indicadores en Vivo (KPIs) de la Bandeja")
    tbl_kpi = doc.add_table(rows=1, cols=3)
    style_table(
        tbl_kpi,
        [1.9, 2.7, 2.2],
        ["Tarjeta KPI", "Qué Mide en Tiempo Real", "Utilidad Operativa"],
        [
            ["Pendientes de Bodega", "Cantidad de Órdenes de Compra (OC-PO) y facturas DTE esperando conteo físico.", "Prioriza las descargas del día en andén (distingue badge OC vs. DTE)."],
            ["⚠️ Con Faltante / Reclamo", "Recepciones en estado 'Parcial (Con Faltante)' (tanto backorders de OC-PO como reclamos DTE en cuenta 1104-09).", "Al hacer clic filtra de inmediato todos los reclamos y backorders abiertos para seguimiento con proveedores."],
            ["Aplicados a Kardex", "Recepciones cerradas al 100% con CPP actualizado.", "Confirma el cierre diario de bodega."],
            ["Homologaciones Aprendidas", "Total de equivalencias memorizadas (Código Proveedor → SKU Interno + Factor).", "Acelera futuras compras del mismo proveedor (pre-llenado automático)."],
            ["Unidades Movidas (Kardex)", "Sumatoria de unidades internas convertidas por empaque.", "Volumen total ingresado al almacén."],
        ],
    )

    # =========================================================================
    # SECCIÓN 4: FASE 1
    # =========================================================================
    add_heading_1(doc, "4. Fase 1: Origen de la Recepción — Buzón DTE Compartido y Envío de OC-PO")

    add_heading_2(doc, "4.1 Origen A: Envío de Orden de Compra (OC-PO) desde [4] Compras")
    add_body_p(
        doc,
        "Cuando el área de abastecimiento emite una Orden de Compra en [4] Compras (precargando las condiciones Crédito/Contado de [6] Business Partners con opción editable para esa OC) y llega el pedido del proveedor:"
    )
    add_numbered_step(doc, 1, "Despacho a Validación Física", "En [4] Compras, sobre la orden en estatus 'Aprobada', el comprador pulsa '📤 Enviar a Bodega (Validación Física)'. El sistema cambia la PO a 'Pendiente Recepción Bodega' y crea la orden de recepción REC-PO-YYYY-XXX en [3] Inventario.")
    add_numbered_step(doc, 2, "Cero Impacto Prematuro (Segregación Real)", "En este paso el ERP NO suma inventario, NO crea Cuenta por Pagar [9] y NO genera póliza en [12] Contabilidad. Todo aguarda el conteo real del almacenista en [3] Inventario (al pulsar '📦 Validar en Bodega [3] ➔' la tarjeta queda destacada arriba como PASO 1 DE 2 sin abrir el modal de golpe).")

    add_heading_2(doc, "4.2 Origen B: Recepción Automática en el Buzón Fiscal DTE Compartido ([4] ↔ [12])")
    add_body_p(
        doc,
        "Cuando el proveedor envía su factura electrónica (DTE-03 o DTE-01) al correo conectado por IMAP (sincronizable desde [4] Compras o [12] Contabilidad con notificación flotante toast) o mediante carga múltiple de archivos .json / .pdf:"
    )
    add_numbered_step(doc, 1, "Control Estricto Anti-Duplicidad y Cruce con OC-PO", "El servidor valida UUID normalizado (codigoGeneracion), Número de Control, facturas en CxP [9] y pólizas en [12] Contabilidad bloqueando duplicados con HTTP 409 sin importar desde qué módulo ingresen (registra origen 📍 Compras [4] o 📍 Contabilidad [12]). Si el DTE referencia una PO ya recibida/facturada en Bodega, se envía automáticamente a Cuarentena para revisión humana y evitar doble registro.")
    add_numbered_step(doc, 2, "Lectura, Clasificación Zero-Touch y CxP [9]", "Si aprueba las validaciones, el motor aplica las reglas IA (Costo/Inventario vs. Gasto), emite la Póliza Contable original por el 100% fiscal (respetando F-07) y registra el pasivo en CxP [9].")
    add_numbered_step(doc, 3, "Encolado Automático en Bodega [3]", "Para compras inventariables, crea una recepción REC-DTE-XXXXXX en estado 'Pendiente Bodega', pre-homologando SKUs conocidos del mismo proveedor.")

    # =========================================================================
    # SECCIÓN 5: FASE 2 (CONTEO FÍSICO CON FALTANTE)
    # =========================================================================
    add_heading_1(doc, "5. Fase 2: Conteo Físico y Registro de Faltante en Bodega (Paso a Paso)")

    add_body_p(
        doc,
        "Una vez que el camión llega a bodega y el equipo realiza el conteo físico contra la orden o factura del proveedor, siga exactamente estos pasos:"
    )

    add_numbered_step(
        doc,
        1,
        "Ubicar y Abrir el Modal de Confirmación (PASO 1 DE 2 → PASO 2 DE 2)",
        "En la pestaña 'Pendiente Bodega' (usando el filtro de origen 'Todos | 🛒 Órdenes OC-PO | 📧 Facturas DTE' si desea aislar las OCs, que aparecen priorizadas arriba), ubique la tarjeta correspondiente y haga clic en '📦 Validar Conteo Físico OC' (para OC-PO) o '📦 Confirmar Bodega & Kardex' (para DTE). Se abrirá la ventana 'Confirmación Física de Bodega & Homologación de Kardex'."
    )
    add_numbered_step(
        doc,
        2,
        "Completar Datos de Control",
        "Verifique o ingrese el 'Responsable de Bodega', el 'Almacén / Bodega Destino' y anote en 'Observaciones de Conteo Físico' la novedad (ej.: 'Faltaron 2 fardos según conteo en andén; piloto firmó acuse de faltante')."
    )
    add_numbered_step(
        doc,
        3,
        "Homologar SKU y Factor de Conversión",
        "Para cada línea del documento, verifique que esté vinculada al SKU interno correcto ('🔗 Vincular a SKU Existente' con buscador predictivo letra a letra) o cree uno al vuelo ('➕ Crear SKU Nuevo en Catálogo'). Confirme el 'Factor Conversión' (por ejemplo, si el proveedor factura 1 fardo F-4 y usted controla unidades sueltas, el factor es 4). Mantenga marcada la casilla '💾 Recordar homologación y factor' para automatizar compras futuras."
    )
    add_numbered_step(
        doc,
        4,
        "Registrar la Cantidad Físicamente Recibida",
        "En el campo 'Cant. Física Recibida' (expresado en la misma unidad de empaque facturada por el proveedor), borre la cantidad pre-llenada y digite exactamente lo que sí ingresó a bodega. Ejemplo: si facturaron 10 cajas y llegaron 8, digite 8. Si de una línea específica no llegó ninguna unidad, digite 0."
    )
    add_numbered_step(
        doc,
        5,
        "Verificar la Simulación en Vivo y Marcar la Casilla Obligatoria",
        "En el panel negro derecho ('📊 Impacto en Kardex (CPP)') confirme el stock final, el nuevo Costo Promedio Ponderado y el aviso ámbar de faltante si aplica. Antes de confirmar, marque obligatoriamente la casilla inferior '☑ Confirmo que revisé y conté físicamente los productos y cantidades en Bodega [3]' (sin marcarla, el botón de confirmación permanece deshabilitado)."
    )
    add_numbered_step(
        doc,
        6,
        "Confirmar y Revisar el Comprobante Inmediato Post-Confirmación",
        "Haga clic en '✅ Confirmar Conteo Físico → Kardex, CxP y Contabilidad' (OC-PO) o '✅ Confirmar Recepción y Actualizar Kardex' (DTE). El sistema cambia automáticamente la vista a 'Aplicado a Kardex' o 'Parcial (Con Faltante)' (manteniendo visible su documento sin saltar a otros DTEs pendientes) y despliega un comprobante resumen con los folios generados y el acceso directo '💳 Ir a CxP [9]'."
    )

    add_callout(
        doc,
        "ADVERTENCIA CRÍTICA: NO USE 'OMITIR ESTA LÍNEA' PARA FALTANTES",
        "La casilla 'Omitir esta línea (no inventariable / flete / servicio)' solo debe marcarse para líneas que NUNCA pertenecen al inventario (como fletes, seguros o recargos). "
        "Si una línea de mercadería no llegó en absoluto (llegaron 0 unidades), DEJE la línea activa, homologue su SKU y digite '0' en 'Cant. Física Recibida'. "
        "Solo así el motor 3-Way Match reclasificará el 100% de esa línea a la cuenta 1104-09 y retendrá su pago en CxP [9].",
        bg_hex="FFF1F2",
        border_hex="E11D48",
    )

    # =========================================================================
    # SECCIÓN 6: FASE 3 (ACCIONES AUTOMÁTICAS)
    # =========================================================================
    add_heading_1(doc, "6. Fase 3: Acciones Automáticas del Sistema (Kardex [3], Contabilidad [12] y CxP [9])")

    add_body_p(
        doc,
        "En el instante en que Bodega [3] confirma una recepción (completa o con faltante), ERP NyTEX ejecuta controles atómicos diferenciados según el origen del documento:"
    )

    tbl_auto = doc.add_table(rows=1, cols=3)
    style_table(
        tbl_auto,
        [1.55, 2.75, 2.5],
        ["Módulo Afectado", "Acción Ejecutada Automáticamente", "Efecto de Control Interno"],
        [
            ["Inventario & Kardex [3]", "Registra movimientos ENTRADA_PO o ENTRADA_DTE únicamente por (Cant. Recibida × Factor Conversión) y calcula el nuevo CPP sobre el costo proporcional recibido. Si una línea recibió 0, no crea entrada de stock.", "Elimina el riesgo de existencias fantasma y mantiene el CPP exacto conforme al Art. 142-A C.T."],
            ["Bodega & Kardex (Bandeja)", "Cambia el estado a 'Aplicado a Kardex' o 'Parcial (Con Faltante)' (y en OC-PO actualiza la PO en [4] Compras a 'Recibida en Almacén' o 'Recibida Parcial (Con Faltante)'), mostrando el comprobante post-confirmación.", "Visibilidad inmediata y sincronizada en [3] Inventario, [4] Compras y [12] Contabilidad sin confusión con otros DTEs."],
            ["Contabilidad Central [12]", "• En OC-PO: Emite Póliza de Provisión (Diario: DEBE 1106-01 + 1108-01 / HABER 2101-01-XX) ÚNICAMENTE por las unidades recibidas — tanto en Crédito como en Contado (Bodega nunca toca bancos).\n• En Factura DTE: Asegura 1104-09 'Reclamos a Proveedores' y emite Póliza DEBE 1104-09 / HABER Inventario (1105-xx) por el Faltante Neto.", "Cuadra la cuenta contable de Inventario con el Kardex [3] al centavo y preserva la conciliación exacta con Tesorería [10]."],
            ["Cuentas por Pagar [9] & Tesorería [10]", "• En OC-PO: Provisiona CxP SIEMPRE con saldo pendiente real por lo recibido ('Al Corriente' en Crédito o 'Por Vencer / Contado Pago Inmediato' en Contado); solo al ejecutar '💳 Programar Pago' se descuenta el banco en Tesorería [10] y se asienta Póliza de Egreso cancelando 2101-01-XX.\n• En Factura DTE: Marca la factura como 'En Disputa / Faltante' y calcula Retenido = Faltante Neto × (Total Factura / Subtotal).", "Protege el flujo de caja: impide auto-liquidar pagos desde Bodega o pagar mercadería no recibida."],
        ],
    )

    add_heading_2(doc, "6.1 ¿Cómo opera el candado de pago en Cuentas por Pagar [9]?")
    add_body_p(
        doc,
        "Mientras una factura DTE permanezca en estado 'En Disputa / Faltante', el módulo CxP [9] aplica una doble barrera (visual en pantalla y validación estricta en el servidor):"
    )
    add_bullet(doc, "Indicador visible en cartera: ", "En la columna Estado aparece la insignia roja 'En Disputa / Faltante' junto a la etiqueta '🔒 Retenido: $X.XX' (al pasar el cursor se muestra el detalle del reclamo y el código de recepción de bodega).")
    add_bullet(doc, "Filtro dedicado: ", "Existe el botón de filtro rápido 'En Disputa / Faltante' en la barra de estado de CxP [9] para revisar todas las facturas retenidas.")
    add_bullet(doc, "Pago seguro de la parte sí recibida: ", "Si Tesorería decide pagar únicamente la mercadería que sí llegó antes de que se resuelva el faltante, al abrir el modal de pago el sistema pre-llena automáticamente el 'Máximo liberable sin pagar faltante' (Saldo actual − Monto Retenido). Si alguien intenta ingresar un monto mayor, el servidor rechaza la operación con una alerta de bloqueo 3-Way Match.")

    # =========================================================================
    # SECCIÓN 7: FASE 4 (RESOLUCIÓN DEL FALTANTE)
    # =========================================================================
    add_heading_1(doc, "7. Fase 4: Resolución de Faltantes — Caminos Oficiales (DTE y OC-PO)")

    add_body_p(
        doc,
        "Tras gestionar el reclamo o backorder con el proveedor (usualmente a través de [4] Compras), abra el filtro 'Parcial (Con Faltante)' en Bodega & Kardex y ejecute la opción que corresponda:"
    )

    # --- CAMINO A ---
    add_heading_2(doc, "7.1 Camino A (DTE y OC-PO): El proveedor entrega las unidades faltantes ('📥 Recibir Faltante Pendiente')")
    add_body_p(
        doc,
        "Utilice esta opción cuando el proveedor envía posteriormente las cajas o unidades pendientes (con Nota de Remisión u orden de reposición física, sin emitir Nota de Crédito)."
    )
    add_numbered_step(doc, 1, "Abrir Modal de Resolución", "En la tarjeta de la recepción en estado 'Parcial (Con Faltante)', haga clic en el botón verde '📥 Recibir Faltante Pendiente'.")
    add_numbered_step(doc, 2, "Confirmar Cantidades que Llegan Ahora", "En la columna 'Recibir Ahora', verifique la cantidad pendiente pre-llenada. Si el proveedor solo trajo una parte del faltante (entrega complementaria parcial), digite únicamente lo que llegó hoy; el sistema admite múltiples entregas parciales.")
    add_numbered_step(doc, 3, "Documentar Responsable y Referencia", "Ingrese el nombre del responsable y en 'Nota / Referencia de Cierre' anote el documento de entrega (ej.: 'Recibido completo con Nota de Remisión #450').")
    add_numbered_step(doc, 4, "Aplicar Cierre", "Haga clic en el botón de confirmación para ingresar el faltante al Kardex [3] y completar el asiento contable.")

    add_body_p(doc, "Efectos automáticos del Camino A:", bold_prefix="Resultado en el ERP — ")
    add_bullet(doc, "Kardex [3]: ", "Crea movimiento tipo ENTRADA_FALTANTE_DTE o ENTRADA_PO_COMPLEMENTARIA, suma las unidades convertidas al stock y recalcula el CPP.")
    add_bullet(doc, "Contabilidad [12]: ", "• En DTE: Genera Póliza de reversión DEBE Inventario (1105-xx) / HABER 1104-09.\n• En OC-PO: Genera Póliza de Provisión complementaria (Diario: Cargo Inventario 1106-01 + IVA Crédito 1108-01 / Abono Subcuenta Auxiliar Proveedor 2101-01-XX).")
    add_bullet(doc, "Cierre en CxP [9] y [4] Compras: ", "• En DTE: Al completarse el 100%, 1104-09 queda en $0.00 y CxP [9] se libera a 'Al Corriente'.\n• En OC-PO: Incrementa automáticamente el saldo pendiente de la factura CxP vinculada sin duplicarla (manteniendo 'Por Vencer' si es Contado o 'Al Corriente' si es Crédito) y, al llegar al 100%, cambia la PO a 'Recibida en Almacén' y la recepción a 'Aplicado a Kardex'.")

    # --- CAMINO B ---
    add_heading_2(doc, "7.2 Camino B (Facturas DTE): El proveedor emite Nota de Crédito DTE-05 ('↩️ Cerrar con Nota de Crédito DTE-05')")
    add_body_p(
        doc,
        "Utilice esta opción en recepciones DTE cuando el proveedor confirma que NO enviará la mercadería faltante y en su lugar emite una Nota de Crédito electrónica (DTE-05) para rebajar el saldo de la factura original."
    )

    add_callout(
        doc,
        "RECOMENDACIÓN FISCAL IMPORTANTE",
        "Siempre que sea posible, espere a que el archivo JSON oficial de la Nota de Crédito (DTE-05) ingrese y se contabilice en el Buzón DTE antes de cerrar el faltante. "
        "De este modo la rebaja del IVA Crédito Fiscal 13% quedará registrada automáticamente para el F-07 y podrá seleccionar la DTE-05 directamente desde el desplegable.",
        bg_hex="FFFBEB",
        border_hex="D97706",
    )

    add_numbered_step(doc, 1, "Abrir Modal de Cierre con NC", "En la tarjeta de la recepción DTE con faltante, haga clic en el botón rojo '↩️ Cerrar con Nota de Crédito DTE-05'.")
    add_numbered_step(doc, 2, "Vincular la Nota de Crédito (2 modalidades)", "Modalidad 1 (Recomendada): Seleccione la DTE-05 ya contabilizada en el desplegable superior (el sistema pre-filtra automáticamente las DTE-05 del mismo proveedor). Modalidad 2 (Manual / Contingencia): Si la NC aún no ha entrado al Buzón DTE, deje el selector en blanco, escriba el 'Folio Nota de Crédito (DTE-05)' y, opcionalmente, el 'Monto Total NC con IVA' (si lo deja vacío, usa automáticamente el monto retenido en CxP).")
    add_numbered_step(doc, 3, "Confirmar el Cierre", "Complete 'Responsable' y 'Nota / Referencia de Cierre', y pulse '✅ Cerrar Faltante con NC y Liberar CxP'.")

    add_body_p(doc, "Efectos automáticos del Camino B:", bold_prefix="Resultado en el ERP — ")
    add_bullet(doc, "Kardex [3] INTACTO: ", "El sistema NO rebaja unidades del Kardex físico (porque las unidades faltantes nunca entraron; esto evita una doble rebaja de stock).")
    add_bullet(doc, "Omisión automática de la DTE-05 en Bodega (Modalidad 1): ", "La recepción pendiente que generó la DTE-05 en bodega se marca automáticamente como 'Omitido' con nota de trazabilidad, evitando que un bodeguero la procese por error como devolución física. Además, el registro CxP auxiliar de la NC se liquida ($0.00).")
    add_bullet(doc, "Póliza de Cierre en Contabilidad [12]: ", "En Modalidad 1 (DTE-05 del Buzón): DEBE Cuenta de Inventario original (1105-xx) / HABER 1104-09 (neutralizando el abono a inventario que efectuó la DTE-05 al contabilizarse y dejando 1104-09 en $0.00). En Modalidad 2 (folio manual): DEBE Proveedores CxP (2101-xx) / HABER 1104-09.")
    add_bullet(doc, "Aplicación directa y liberación en CxP [9]: ", "Descuenta el monto bruto de la NC (con IVA) del saldo de la factura original, registra el abono en el historial de pagos como 'Nota de Crédito DTE-05 (Cierre Faltante Bodega)', marca la disputa como 'Resuelta' (Retenido = $0.00) y cambia el estado de la factura a 'Al Corriente' (o 'Pagada' si el saldo llega a $0.00).")

    # --- CAMINO C (OC-PO) ---
    add_heading_2(doc, "7.3 Camino C (Exclusivo OC-PO): Cierre Definitivo de Backorder ('🚫 Cerrar Saldo Faltante OC')")
    add_body_p(
        doc,
        "Utilice esta opción en una Orden de Compra (OC-PO) en estado 'Recepción Parcial (Backorder)' cuando el proveedor confirma que NO surtirá las unidades faltantes y se acuerda dar por concluida la orden con lo ya recibido:"
    )
    add_numbered_step(doc, 1, "Pulsar '🚫 Cerrar Saldo Faltante OC'", "En la tarjeta de la recepción OC-PO en 'Parcial (Con Faltante)', haga clic en el botón '🚫 Cerrar Saldo Faltante OC' (acción CIERRE_PARCIAL_OC).")
    add_numbered_step(doc, 2, "Documentar Motivo de Cierre", "Anote la justificación (ej. 'Proveedor sin inventario remanente; orden cerrada por común acuerdo') y confirme.")
    add_body_p(doc, "Efectos automáticos del Camino C:", bold_prefix="Resultado en el ERP — ")
    add_bullet(doc, "Kardex [3], CxP [9] y Contabilidad [12] sin distorsiones: ", "Dado que la OC-PO únicamente ingresó al Kardex, provisionó en CxP y contabilizó las unidades realmente recibidas, el cierre parcial NO requiere reversas ni cuenta 1104-09; simplemente cierra el backorder marcando la recepción como 'Aplicado a Kardex' y la PO como 'Recibida en Almacén' (cerrada por lo recibido).")

    doc.add_page_break()

    # =========================================================================
    # SECCIÓN 8: CASO PRÁCTICO NUMÉRICO COMPLETO
    # =========================================================================
    add_heading_1(doc, "8. Caso Práctico Numérico Completo (Trazabilidad al Centavo)")

    add_body_p(
        doc,
        "Escenario DTE: Se compra mercadería a un proveedor nacional con Comprobante de Crédito Fiscal (DTE-03) a crédito 30 días. "
        "La factura indica 10 fardos (empaque F-4 = factor ×4 → 40 unidades internas) a $100.00 neto cada fardo. "
        "Total factura: $1,000.00 subtotal + $130.00 IVA 13% = $1,130.00. Al abrir el camión en bodega [3] solo llegan 8 fardos (faltan 2 fardos = 8 unidades = $200.00 neto / $226.00 con IVA)."
    )

    add_heading_2(doc, "8.1 Etapa 1 y 2: Ingreso de DTE-03 y Confirmación Parcial en Bodega [3] (8 de 10 fardos)")
    tbl_ex1 = doc.add_table(rows=1, cols=5)
    style_table(
        tbl_ex1,
        [1.5, 2.2, 1.0, 1.0, 1.1],
        ["Momento / Póliza", "Cuenta Contable", "DEBE ($)", "HABER ($)", "Impacto Operativo"],
        [
            ["1. Llega DTE-03 (Buzón [4]↔[12])", "1105-01 Inventario Mercadería\n1108-01 IVA Crédito Fiscal 13%\n2101-01 Proveedores (CxP)", "1,000.00\n130.00\n0.00", "0.00\n0.00\n1,130.00", "CxP: $1,130.00\nKardex [3]: Pendiente\nF-07: +$130.00 IVA"],
            ["2. Bodega [3] confirma 8 fardos (×4 = 32 uds)", "1104-09 Reclamos Proveedores\n1105-01 Inventario Mercadería", "200.00\n0.00", "0.00\n200.00", "Kardex [3]: +32 uds ($800.00 @ $25.00)\nCxP: En Disputa\n🔒 Retenido: $226.00\nMáx. pagable: $904.00"],
            ["SALDO PARCIAL CUADRADO", "1105-01 Inventario = $800.00  |  1104-09 = $200.00  |  Kardex [3] = $800.00", "—", "—", "Descuadre Contable vs. Kardex: $0.00"],
        ],
        align_rights=[2, 3],
    )

    add_heading_2(doc, "8.2 Etapa 3 — Comparativa de Cierre: Camino A vs. Camino B")
    tbl_ex2 = doc.add_table(rows=1, cols=5)
    style_table(
        tbl_ex2,
        [1.6, 2.1, 0.95, 0.95, 1.2],
        ["Opción de Cierre", "Asiento(s) Contable(s)", "DEBE ($)", "HABER ($)", "Saldos Finales"],
        [
            [
                "CAMINO A:\nEntrega Pendiente\n(+2 fardos = +8 uds)",
                "Póliza Cierre Bodega:\n1105-01 Inventario Mercadería\n1104-09 Reclamos Proveedores",
                "200.00\n0.00",
                "0.00\n200.00",
                "Kardex [3]: 40 uds ($1,000.00)\n1105-01: $1,000.00\n1104-09: $0.00\nIVA F-07: $130.00\nCxP a pagar: $1,130.00"
            ],
            [
                "CAMINO B:\nNota de Crédito DTE-05\n($200 neto + $26 IVA = $226)",
                "a) Al entrar DTE-05 en Buzón:\n2101-01 Proveedores (CxP)\n1105-01 Inventario Mercadería\n1108-01 IVA Crédito Fiscal 13%\n\nb) Al cerrar faltante con NC:\n1105-01 Inventario Mercadería\n1104-09 Reclamos Proveedores",
                "226.00\n0.00\n0.00\n\n200.00\n0.00",
                "0.00\n200.00\n26.00\n\n0.00\n200.00",
                "Kardex [3]: 32 uds ($800.00)\n1105-01: $800.00\n1104-09: $0.00\nIVA F-07: $104.00\nCxP a pagar: $904.00"
            ],
        ],
        align_rights=[2, 3],
    )

    add_callout(
        doc,
        "COMPROBACIÓN DE CUADRE PERFECTO EN AMBOS CAMINOS",
        "Observe que en el Camino A el inventario contable y el Kardex [3] cierran en exactamente $1,000.00 (40 unidades) con $1,130.00 por pagar. "
        "En el Camino B el inventario contable y el Kardex [3] cierran en exactamente $800.00 (32 unidades), el IVA F-07 queda en $104.00 (13% de $800.00), "
        "la cuenta puente 1104-09 queda en $0.00 y el saldo real a pagar en CxP [9] queda en $904.00 ($800.00 + $104.00 IVA).",
        bg_hex="F0FDF4",
        border_hex="10B981",
    )

    # =========================================================================
    # SECCIÓN 9: OTROS ESCENARIOS (SOBRANTES, DEVOLUCIONES, AJUSTES, RECHAZO OC)
    # =========================================================================
    add_heading_1(doc, "9. Otros Escenarios: Sobrantes, Devoluciones, Ajustes de Precio y Rechazo de OC")

    add_body_p(
        doc,
        "El cuadro siguiente resume el procedimiento oficial para todos los casos de diferencia, rechazo o cruce entre bodega, compras y facturación:"
    )

    tbl_other = doc.add_table(rows=1, cols=3)
    style_table(
        tbl_other,
        [1.7, 2.75, 2.35],
        ["Escenario Detectado", "Cómo Proceder en ERP NyTEX", "Impacto en Kardex y Contabilidad"],
        [
            [
                "1. Faltante Físico\n(Recibido < Pedido / Facturado)",
                "En 'Confirmar Bodega & Kardex', digitar la cantidad real recibida (puede ser 0). Luego resolver con 'Recibir Faltante Pendiente', 'Cerrar con DTE-05' (DTE) o 'Cerrar Saldo Faltante OC' (OC-PO).",
                "En DTE activa 1104-09 + retención CxP [9]. En OC-PO solo contabiliza y provisiona lo recibido."
            ],
            [
                "2. Sobrante Físico\n(Recibido > Facturado)",
                "NO ingresar una cantidad mayor a la facturada en la recepción original. (a) Si el exceso se devuelve al transportista: confirmar solo la cantidad facturada y anotarlo en observaciones. (b) Si la empresa decide quedarse con el exceso: confirmar la cantidad facturada y solicitar al proveedor una Nota de Débito (DTE-06) o factura complementaria, procesándola como '📥 Ingreso Adicional de Unidades'.",
                "Evita inflar el costo del Kardex [3] por encima de la póliza fiscal y mantiene respaldado documentalmente el exceso ante auditoría."
            ],
            [
                "3. Devolución Física Posterior\n(Ya se había recibido 100%)",
                "Cuando llegue la Nota de Crédito (DTE-05) al Buzón DTE, abrir su recepción en Bodega [3] y elegir '↩️ Devolución Física de Mercadería'.",
                "Rebaja stock del Kardex [3] (movimiento SALIDA_NC_DTE; valida existencia disponible) y recalcula el CPP."
            ],
            [
                "4. Descuento o Recargo Solo en Precio\n(Sin mover unidades)",
                "Al recibir DTE-05 (descuento) o DTE-06 (recargo de precio/flete inventariable), elegir '💲 Solo Descuento / Ajuste de Precio (Sin mover unidades)'.",
                "Mantiene intacto el stock físico (movimiento AJUSTE_COSTO_DTE ±0 uds) y únicamente recalcula el Costo Promedio Ponderado."
            ],
            [
                "5. Servicio / Flete / No Inventariable",
                "Si toda la factura es gasto no inventariable: usar botón 'Omitir'. Si solo una línea es flete dentro de una compra de mercadería: marcar 'Omitir esta línea'.",
                "No genera movimiento en Kardex [3]; conserva su póliza contable intacta."
            ],
            [
                "6. Rechazo / Omisión de OC-PO en Bodega [3]",
                "Si la mercadería de una OC enviada desde [4] Compras llega dañada o no corresponde, pulsar 'Omitir / Rechazar' en la recepción REC-PO pendiente.",
                "Devuelve la PO limpiamente a estado 'Aprobada' en [4] Compras con 0 impacto en Kardex, CxP [9] ni Contabilidad [12]."
            ],
            [
                "7. Cruce DTE contra OC-PO ya Recibida",
                "Si llega un DTE al Buzón Compartido ([4]↔[12]) haciendo referencia a una PO ya recibida/facturada en Bodega [3], el sistema lo envía automáticamente a 'Cuarentena'.",
                "Impide doble ingreso a inventario, doble CxP y doble asiento contable; requiere revisión de Contabilidad/Compras."
            ],
        ],
    )

    # =========================================================================
    # SECCIÓN 10: MATRIZ RACI, AUDITORÍA Y POLÍTICAS
    # =========================================================================
    add_heading_1(doc, "10. Matriz de Responsabilidades, Auditoría y Políticas Obligatorias")

    tbl_raci = doc.add_table(rows=1, cols=4)
    style_table(
        tbl_raci,
        [1.55, 1.8, 1.85, 1.6],
        ["Rol / Área", "Responsabilidad Principal", "Acción en ERP NyTEX", "Control que Garantiza"],
        [
            ["Compras / Abastecimiento [4]", "Emitir OC-PO, despachar a validación física, operar Buzón DTE Compartido y gestionar reclamos/backorders.", "Ejecutar '📤 Enviar a Bodega', sincronizar Buzón DTE y dar seguimiento a 'Parcial (Con Faltante)'.", "Segregación de funciones y cierre oportuno de backorders y reclamos."],
            ["Jefe de Bodega / Almacén [3]", "Contar físicamente cada descarga (OC-PO y DTE), homologar SKUs/factores y confirmar entregas complementarias.", "Ejecutar 'Confirmar Bodega & Kardex', 'Recibir Faltante Pendiente' o 'Cerrar Saldo Faltante OC'.", "Exactitud de existencias físicas y Costo Promedio Ponderado (Art. 142-A)."],
            ["Contabilidad / Buzón Fiscal [12]", "Supervisar Buzón DTE Compartido (DTE-03/05/06), revisar Cuarentena y conciliar cuenta puente 1104-09.", "Sincronizar Buzón DTE, auditar bloqueos HTTP 409 y conciliar 1104-09 antes de cierre mensual.", "Integridad fiscal F-07, cero duplicidad y cuadre Libro Mayor vs. Kardex [3]."],
            ["Cuentas por Pagar / Tesorería [9/10]", "Respetar retenciones activas en cartera y ejecutar pagos únicamente por montos liberados.", "Monitorear filtro 'En Disputa / Faltante' en CxP [9] y pagar máximo seguro.", "Cero pagos por mercadería no recibida."],
        ],
    )

    add_heading_2(doc, "10.1 Eventos Registrados en la Bitácora Inmutable de Auditoría")
    add_body_p(doc, "Cada transición queda registrada con fecha/hora ISO, usuario responsable y detalle financiero en el registro de auditoría del sistema:")
    add_bullet(doc, "PO_ENVIADA_BODEGA (INFO): ", "Despacho de Orden de Compra desde [4] Compras a validación física en [3] Bodega (0 impacto financiero/stock).")
    add_bullet(doc, "KARDEX_DTE_CONFIRMADO / PO_RECEPCION_CONFIRMADA (INFO): ", "Recepción confirmada en Bodega [3] (Kardex CPP, CxP [9], Póliza [12]) y homologaciones memorizadas.")
    add_bullet(doc, "AUTO_DTE_CONTABILIZADO (INFO): ", "Ingreso Zero-Touch en Buzón DTE Compartido (registrando módulo origen 📍 Compras [4] o 📍 Contabilidad [12]), póliza, CxP y encolado en Bodega [3].")
    add_bullet(doc, "DTE_DUPLICADO_BLOQUEADO (WARNING): ", "Rechazo estricto HTTP 409 ante intento de re-contabilizar un UUID o Número de Control ya existente en Buzón, CxP o Contabilidad.")
    add_bullet(doc, "KARDEX_DTE_PARCIAL_FALTANTE (WARNING): ", "Recepción parcial con faltante, código de póliza 1104-09 (en DTE) y factura CxP puesta en Disputa con monto retenido.")
    add_bullet(doc, "KARDEX_FALTANTE_RECIBIDO (INFO): ", "Ingreso físico posterior de faltante/backorder pendiente, unidades aplicadas y póliza de reversión 1104-09 o complementaria OC-PO.")
    add_bullet(doc, "KARDEX_FALTANTE_CERRADO_NC / PO_CIERRE_PARCIAL (INFO): ", "Cierre de faltante DTE con Nota de Crédito DTE-05 sin rebaja de Kardex, o cierre definitivo de saldo backorder en OC-PO.")

    add_callout(
        doc,
        "POLÍTICAS OBLIGATORIAS DE CONTROL INTERNO",
        "1. Segregación y Conteo Físico Obligatorio: [4] Compras jamás ingresa stock directamente; [3] Bodega debe contar físicamente cada OC-PO y DTE el mismo día de la descarga.\n"
        "2. Plazo Máximo en Cuenta 1104-09: Ningún reclamo en cuenta 1104-09 debe exceder 15 días calendario sin resolución (entrega pendiente o DTE-05) antes del cierre contable mensual.\n"
        "3. Prohibición de Doble Rebaja con DTE-05: Cuando una Nota de Crédito corresponda a un faltante de bodega, SIEMPRE ciérrela desde el botón '↩️ Cerrar con Nota de Crédito DTE-05' de la recepción parcial (no la confirme como devolución física independiente).\n"
        "4. Revisión de Cuarentena en Cruce OC vs. DTE: Nunca aprobar en Cuarentena un DTE que corresponda a una OC ya contabilizada en Bodega sin verificar primero la póliza y el folio CxP existentes.\n"
        "5. Conciliación Previa al Cierre Mensual: Contabilidad [12] verificará que el KPI '⚠️ Con Faltante / Reclamo' esté conciliado con el auxiliar de la cuenta 1104-09 y con las facturas 'En Disputa / Faltante' de CxP [9].",
        bg_hex="FFF1F2",
        border_hex="E11D48",
    )

    # =========================================================================
    # SECCIÓN 11: PREGUNTAS FRECUENTES
    # =========================================================================
    add_heading_1(doc, "11. Preguntas Frecuentes y Solución de Dudas Operativas")

    faqs = [
        (
            "¿Si envío una Orden de Compra a Bodega desde [4] Compras, se afecta inmediatamente el inventario o Contabilidad?",
            "No. Gracias a la segregación de funciones en 2 pasos, al pulsar '📤 Enviar a Bodega (Validación Física)' la PO solo cambia a 'En Validación Bodega' y aparece en la bandeja de [3] Inventario. El Kardex, CxP [9] y Contabilidad [12] únicamente se actualizan cuando el almacenista cuenta físicamente y confirma en [3] Inventario — y solo por las unidades realmente recibidas."
        ),
        (
            "¿Pueden [4] Compras y [12] Contabilidad sincronizar el mismo Buzón DTE sin riesgo de duplicar facturas en Contabilidad?",
            "Sí. Ambos módulos comparten exactamente la misma bandeja en tiempo real (con notificación flotante toast en ambos y trazabilidad de origen 📍 Compras [4] / 📍 Contabilidad [12]). El servidor aplica bloqueo estricto HTTP 409 validando UUID, Número de Control, CxP, Libro Diario y doble aprobación de Cuarentena, haciendo imposible duplicar un asiento."
        ),
        (
            "¿Qué hago si la factura ya estaba pagada de contado y al llegar a bodega hubo faltante?",
            "El sistema igual registra solo lo recibido en Kardex [3], crea la póliza DEBE 1104-09 / HABER Inventario y marca la recepción como 'Parcial (Con Faltante)' (conservando el estado 'Liquidada/Pagada' en CxP [9]). La cuenta 1104-09 refleja exactamente el saldo a favor por cobrar o reponer por el proveedor."
        ),
        (
            "¿Qué pasa si el proveedor entrega el faltante o backorder en dos viajes distintos?",
            "El modal '📥 Recibir Faltante Pendiente' soporta múltiples entregas parciales tanto para DTE como para OC-PO. En cada viaje registra únicamente lo que llegó ese día (en DTE reduce 1104-09 y la retención en CxP; en OC-PO genera la póliza y el ajuste CxP complementarios) hasta completar el 100%."
        ),
        (
            "¿Puedo pagar al proveedor la parte de la mercadería que SÍ llegó mientras esperamos la Nota de Crédito?",
            "Sí. En CxP [9], al hacer clic en pagar la factura 'En Disputa / Faltante', el sistema calcula y sugiere automáticamente el monto máximo seguro (Saldo − Retenido). Puede dispersar ese pago sin problema y el saldo retenido seguirá protegido hasta cerrar el faltante."
        ),
        (
            "¿Qué sucede si ya cerré un faltante con una DTE-05 seleccionada del Buzón: debo ir a omitir esa DTE-05 en Bodega?",
            "No es necesario. Al vincular la DTE-05 desde el modal '↩️ Cerrar con Nota de Crédito DTE-05', ERP NyTEX marca automáticamente la recepción de esa NC como 'Omitido' y liquida su registro auxiliar de CxP."
        ),
        (
            "¿Por qué no debo poner una cantidad recibida mayor a la facturada si llegó producto de más?",
            "Porque el control 3-Way Match solo genera póliza puente para faltantes (Recibido < Facturado). Si digita más de lo facturado, el Kardex [3] sumaría costo por encima de la factura original generando descuadre contable. Para sobrantes aceptados, confirme la cantidad facturada y solicite una DTE-06 o factura complementaria."
        ),
    ]
    for q, a in faqs:
        add_heading_3(doc, f"• {q}")
        add_body_p(doc, a, space_after=6)

    # =========================================================================
    # GUARDAR ARCHIVOS DOCX
    # =========================================================================
    base_dir = os.path.dirname(os.path.abspath(__file__))
    manuals_root = os.path.join(base_dir, "Manuales de usuarios NyTEX")
    folder_out = os.path.join(manuals_root, "Control de Diferencias Bodega vs Factura (3-Way Match)")
    os.makedirs(folder_out, exist_ok=True)

    file_docx_folder = os.path.join(
        folder_out, "NyTEX_Manual_Control_Diferencias_Bodega_vs_Factura_3Way_Match.docx"
    )
    file_docx_root = os.path.join(
        manuals_root, "Manual de Usuario - Control de Diferencias en Recepción de Bodega vs Factura (3-Way Match).docx"
    )

    doc.save(file_docx_folder)
    print(f"✅ Archivo DOCX oficial generado: {file_docx_folder}")
    doc.save(file_docx_root)
    print(f"✅ Copia DOCX en raíz de manuales: {file_docx_root}")


if __name__ == "__main__":
    build_document()
