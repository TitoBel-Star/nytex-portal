// Corporación NyTEX ERP — Catálogo de Ciclos de Negocio y Directorio de Roles/Empleados para Process Mining
// Garantiza separación estricta entre:
//   - location (Ubicación / Sede): Oficinas Centrales | Bodega Central | Sucursales
//   - role (Tipo de Rol / Puesto): solo puestos, nunca nombres propios
//   - resource (Usuario / Empleado): solo nombres reales de empleados, nunca puestos

export const CANONICAL_LOCATIONS = [
  'Oficinas Centrales',
  'Bodega Central',
  'Sucursales'
];

export const EMPLOYEE_DIRECTORY = [
  // Asesor Comercial
  { name: 'Ana Gómez', role: 'Asesor Comercial', location: 'Sucursales' },
  { name: 'Luis Pérez', role: 'Asesor Comercial', location: 'Sucursales' },
  { name: 'María Rodríguez', role: 'Asesor Comercial', location: 'Oficinas Centrales' },
  { name: 'Juan Martínez', role: 'Asesor Comercial', location: 'Sucursales' },
  // Ejecutivo de Ventas
  { name: 'Carlos Mendoza', role: 'Ejecutivo de Ventas', location: 'Oficinas Centrales' },
  { name: 'Elena Silva', role: 'Ejecutivo de Ventas', location: 'Oficinas Centrales' },
  { name: 'Alejandro Castillo', role: 'Ejecutivo de Ventas', location: 'Sucursales' },
  // Comprador
  { name: 'Laura Vega', role: 'Comprador', location: 'Oficinas Centrales' },
  { name: 'Diego Herrera', role: 'Comprador', location: 'Oficinas Centrales' },
  { name: 'Sofía Navarro', role: 'Comprador', location: 'Bodega Central' },
  // Bodeguero
  { name: 'Carlos Ramírez', role: 'Bodeguero', location: 'Bodega Central' },
  { name: 'Jorge Morales', role: 'Bodeguero', location: 'Bodega Central' },
  { name: 'Héctor Pineda', role: 'Bodeguero', location: 'Sucursales' },
  // Coordinador Logístico
  { name: 'Roberto Flores', role: 'Coordinador Logístico', location: 'Bodega Central' },
  { name: 'Javier Treviño', role: 'Coordinador Logístico', location: 'Bodega Central' },
  { name: 'Óscar Campos', role: 'Coordinador Logístico', location: 'Sucursales' },
  // Facturación
  { name: 'Patricia López', role: 'Facturación', location: 'Oficinas Centrales' },
  { name: 'Andrea Castro', role: 'Facturación', location: 'Sucursales' },
  // Cajero
  { name: 'Valeria Ruiz', role: 'Cajero', location: 'Sucursales' },
  { name: 'Fernando Ortiz', role: 'Cajero', location: 'Sucursales' },
  { name: 'Daniela Mejía', role: 'Cajero', location: 'Oficinas Centrales' },
  // Contador
  { name: 'Ricardo Paredes', role: 'Contador', location: 'Oficinas Centrales' },
  { name: 'Gabriela Solís', role: 'Contador', location: 'Oficinas Centrales' },
  // Contralor
  { name: 'Eduardo Vargas', role: 'Contralor', location: 'Oficinas Centrales' },
  { name: 'Mónica Delgado', role: 'Contralor', location: 'Oficinas Centrales' },
  // Tesorería
  { name: 'Mariana Garza', role: 'Tesorería', location: 'Oficinas Centrales' },
  { name: 'Esteban Cordero', role: 'Tesorería', location: 'Oficinas Centrales' },
  // Analista RRHH
  { name: 'Claudia Serrano', role: 'Analista RRHH', location: 'Oficinas Centrales' },
  { name: 'Lucía Benítez', role: 'Analista RRHH', location: 'Oficinas Centrales' },
  { name: 'Raúl Fuentes', role: 'Analista RRHH', location: 'Bodega Central' }
];

const EMP_MAP = Object.fromEntries(EMPLOYEE_DIRECTORY.map(e => [e.name, e]));

function buildCsvFromCases(cases) {
  const header = 'case_id,activity,timestamp,location,role,resource,amount,lost_reason';
  const lines = [header];
  cases.forEach(c => {
    c.events.forEach(ev => {
      const emp = EMP_MAP[ev.resource];
      const location = ev.location || (emp ? emp.location : 'Oficinas Centrales');
      const role = ev.role || (emp ? emp.role : 'Contador');
      const amount = ev.amount !== undefined ? ev.amount : (c.amount || 0);
      const reason = (ev.lostReason || '').replace(/"/g, '""');
      const act = ev.activity.replace(/"/g, '""');
      lines.push(
        `"${c.caseId}","${act}","${ev.timestamp}","${location}","${role}","${ev.resource}","${amount}","${reason}"`
      );
    });
  });
  return lines.join('\n');
}

// Helper to add hours to a base timestamp string 'YYYY-MM-DD HH:MM:SS'
function addHours(baseIso, hours) {
  const d = new Date(baseIso.replace(' ', 'T') + 'Z');
  d.setMinutes(d.getMinutes() + Math.round(hours * 60));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
}

// =========================================================================
// 1. CICLO COMPLETO DE LA EMPRESA (END-TO-END)
// =========================================================================
function generateE2ECsv() {
  const templates = [
    { id: 'E2E-2026-001', start: '2026-10-01 08:00:00', amount: 42500, asesor: 'Ana Gómez', ejec: 'Carlos Mendoza', comp: 'Laura Vega', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', caj: 'Valeria Ruiz', tes: 'Mariana Garza', cont: 'Ricardo Paredes', variant: 'happy' },
    { id: 'E2E-2026-002', start: '2026-10-01 09:30:00', amount: 68000, asesor: 'María Rodríguez', ejec: 'Elena Silva', comp: 'Diego Herrera', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Patricia López', caj: 'Daniela Mejía', tes: 'Esteban Cordero', cont: 'Gabriela Solís', variant: 'happy' },
    { id: 'E2E-2026-003', start: '2026-10-02 08:15:00', amount: 29400, asesor: 'Luis Pérez', ejec: 'Alejandro Castillo', comp: 'Sofía Navarro', bod: 'Héctor Pineda', log: 'Óscar Campos', fac: 'Andrea Castro', caj: 'Fernando Ortiz', tes: 'Mariana Garza', cont: 'Ricardo Paredes', variant: 'bottleneck_logistics' },
    { id: 'E2E-2026-004', start: '2026-10-02 10:00:00', amount: 54200, asesor: 'Juan Martínez', ejec: 'Carlos Mendoza', comp: 'Laura Vega', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Andrea Castro', caj: 'Valeria Ruiz', tes: 'Mariana Garza', cont: 'Gabriela Solís', variant: 'stockout_reproc' },
    { id: 'E2E-2026-005', start: '2026-10-03 08:00:00', amount: 37800, asesor: 'Ana Gómez', ejec: 'Elena Silva', comp: 'Diego Herrera', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Patricia López', caj: 'Fernando Ortiz', tes: 'Esteban Cordero', cont: 'Ricardo Paredes', variant: 'happy' },
    { id: 'E2E-2026-006', start: '2026-10-04 08:45:00', amount: 81500, asesor: 'María Rodríguez', ejec: 'Carlos Mendoza', comp: 'Sofía Navarro', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', caj: 'Daniela Mejía', tes: 'Mariana Garza', cont: 'Gabriela Solís', variant: 'credit_hold' },
    { id: 'E2E-2026-007', start: '2026-10-04 11:00:00', amount: 23600, asesor: 'Luis Pérez', ejec: 'Alejandro Castillo', comp: 'Laura Vega', bod: 'Héctor Pineda', log: 'Óscar Campos', fac: 'Andrea Castro', caj: 'Valeria Ruiz', tes: 'Esteban Cordero', cont: 'Ricardo Paredes', variant: 'happy' },
    { id: 'E2E-2026-008', start: '2026-10-05 08:30:00', amount: 49100, asesor: 'Juan Martínez', ejec: 'Elena Silva', comp: 'Diego Herrera', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Patricia López', caj: 'Fernando Ortiz', tes: 'Mariana Garza', cont: 'Gabriela Solís', variant: 'rework_accounting' },
    { id: 'E2E-2026-009', start: '2026-10-06 09:00:00', amount: 61300, asesor: 'Ana Gómez', ejec: 'Carlos Mendoza', comp: 'Sofía Navarro', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Andrea Castro', caj: 'Valeria Ruiz', tes: 'Mariana Garza', cont: 'Ricardo Paredes', variant: 'happy' },
    { id: 'E2E-2026-010', start: '2026-10-07 08:00:00', amount: 33900, asesor: 'María Rodríguez', ejec: 'Alejandro Castillo', comp: 'Laura Vega', bod: 'Héctor Pineda', log: 'Óscar Campos', fac: 'Patricia López', caj: 'Daniela Mejía', tes: 'Esteban Cordero', cont: 'Gabriela Solís', variant: 'bottleneck_logistics' },
    { id: 'E2E-2026-011', start: '2026-10-08 09:15:00', amount: 46700, asesor: 'Luis Pérez', ejec: 'Elena Silva', comp: 'Diego Herrera', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Andrea Castro', caj: 'Fernando Ortiz', tes: 'Mariana Garza', cont: 'Ricardo Paredes', variant: 'happy' },
    { id: 'E2E-2026-012', start: '2026-10-09 08:30:00', amount: 74000, asesor: 'Juan Martínez', ejec: 'Carlos Mendoza', comp: 'Sofía Navarro', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', caj: 'Valeria Ruiz', tes: 'Esteban Cordero', cont: 'Gabriela Solís', variant: 'stockout_reproc' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    push('1. Captación y Cotización CRM', 0, t.asesor);
    push('2. Cierre Comercial y Pedido', 4, t.ejec);

    if (t.variant === 'credit_hold') {
      push('Revisión Crédito Excepcional', 18, 'Eduardo Vargas', 'Retención de crédito por límite excedido');
    }

    if (t.variant === 'stockout_reproc') {
      push('3. Abastecimiento y Orden de Compra', 6, t.comp, 'Quiebre de stock: compra urgente a proveedor');
      push('4. Recepción y Surtido en Bodega', 22, t.bod, 'Demora por reposición de inventario');
    } else {
      push('3. Abastecimiento y Orden de Compra', 3, t.comp);
      push('4. Recepción y Surtido en Bodega', 5, t.bod);
    }

    if (t.variant === 'bottleneck_logistics') {
      push('5. Despacho y Entrega Logística', 32, t.log, 'Cuello de botella en despacho logístico');
    } else {
      push('5. Despacho y Entrega Logística', 6, t.log);
    }

    push('6. Facturación DTE y Caja', 2, t.fac);
    push('7. Cobro y Liquidación en Tesorería', 4, t.variant === 'happy' ? t.tes : t.caj);

    if (t.variant === 'rework_accounting') {
      push('8. Conciliación y Póliza Contable', 6, t.cont, 'Ajuste contable por diferencia en aplicación');
      push('8. Conciliación y Póliza Contable', 8, t.cont, 'Re-trabajo en póliza de cierre');
    } else {
      push('8. Conciliación y Póliza Contable', 4, t.cont);
    }

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

// =========================================================================
// 2. PROCESO COMERCIAL CRM (SYNEX CLOUD)
// =========================================================================
function generateCrmCsv() {
  const templates = [
    { id: 'OPP-001', start: '2026-09-01 08:00:00', amount: 18000, asesor: 'Ana Gómez', ejec: 'Carlos Mendoza', bod: 'Carlos Ramírez', type: 'demo_won' },
    { id: 'OPP-002', start: '2026-09-01 09:00:00', amount: 25000, asesor: 'Luis Pérez', ejec: 'Carlos Mendoza', bod: 'Jorge Morales', type: 'demo_won' },
    { id: 'OPP-003', start: '2026-09-02 08:30:00', amount: 12000, asesor: 'María Rodríguez', ejec: 'Elena Silva', bod: null, type: 'direct_won' },
    { id: 'OPP-004', start: '2026-09-02 09:00:00', amount: 32000, asesor: 'Juan Martínez', ejec: 'Alejandro Castillo', bod: 'Héctor Pineda', type: 'demo_won' },
    { id: 'OPP-005', start: '2026-09-03 08:00:00', amount: 9500, asesor: 'Ana Gómez', ejec: 'Elena Silva', bod: null, type: 'direct_won' },
    { id: 'OPP-006', start: '2026-09-03 09:00:00', amount: 14000, asesor: 'Luis Pérez', ejec: 'Carlos Mendoza', bod: 'Carlos Ramírez', type: 'demo_won' },
    { id: 'OPP-007', start: '2026-09-04 08:30:00', amount: 21000, asesor: 'María Rodríguez', ejec: 'Elena Silva', bod: 'Jorge Morales', type: 'demo_won' },
    { id: 'OPP-008', start: '2026-09-05 08:00:00', amount: 16000, asesor: 'Juan Martínez', ejec: 'Alejandro Castillo', bod: null, type: 'direct_won' },
    { id: 'OPP-009', start: '2026-09-05 09:00:00', amount: 28000, asesor: 'Ana Gómez', ejec: 'Carlos Mendoza', bod: 'Carlos Ramírez', type: 'demo_won' },
    { id: 'OPP-010', start: '2026-09-06 08:30:00', amount: 19000, asesor: 'Luis Pérez', ejec: 'Elena Silva', bod: null, type: 'direct_won' },
    { id: 'OPP-011', start: '2026-09-07 08:00:00', amount: 11000, asesor: 'María Rodríguez', ejec: 'Carlos Mendoza', bod: 'Jorge Morales', type: 'loop_won' },
    { id: 'OPP-012', start: '2026-09-07 09:00:00', amount: 8000, asesor: 'Juan Martínez', ejec: 'Alejandro Castillo', bod: null, type: 'rejected_quote', reason: 'Precio alto frente a competencia' },
    { id: 'OPP-013', start: '2026-09-08 08:00:00', amount: 15000, asesor: 'Ana Gómez', ejec: 'Carlos Mendoza', bod: 'Carlos Ramírez', type: 'lost_negotiation', reason: 'No quiere esa marca o calidad' },
    { id: 'OPP-014', start: '2026-09-08 08:30:00', amount: 22000, asesor: 'Luis Pérez', ejec: 'Elena Silva', bod: null, type: 'rejected_quote', reason: 'Sin línea de crédito aprobada' },
    { id: 'OPP-015', start: '2026-09-09 08:00:00', amount: 17000, asesor: 'María Rodríguez', ejec: 'Elena Silva', bod: 'Jorge Morales', type: 'lost_negotiation', reason: 'Sin existencias en Bodega Central' },
    { id: 'OPP-016', start: '2026-09-09 09:00:00', amount: 13000, asesor: 'Juan Martínez', ejec: 'Alejandro Castillo', bod: null, type: 'rejected_quote', reason: 'Mala experiencia anterior con entregas' },
    { id: 'OPP-017', start: '2026-09-10 08:00:00', amount: 20000, asesor: 'Ana Gómez', ejec: 'Carlos Mendoza', bod: null, type: 'lost_negotiation', reason: 'Condiciones de pago rechazadas' },
    { id: 'OPP-018', start: '2026-09-10 08:30:00', amount: 30000, asesor: 'Luis Pérez', ejec: 'Carlos Mendoza', bod: 'Carlos Ramírez', type: 'loop_won' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    push('Crear Lead', 0, t.asesor);
    push('Contactar Cliente', 2, t.asesor);
    push('Calificar Lead', 22, t.asesor);
    push('Enviar Cotización', 24, t.asesor);

    if (t.type === 'rejected_quote') {
      push('Prospecto no aceptó cotización', 28, t.asesor, t.reason);
      push('Cerrar Perdido', 1, t.asesor, t.reason);
    } else if (t.type === 'direct_won') {
      push('Prospecto aceptó cotización', 22, t.asesor);
      push('Enviar Propuesta', 24, t.asesor);
      push('Negociación', 30, t.ejec);
      push('Cerrar Ganado', 42, t.ejec);
    } else {
      if (t.bod) {
        push('Validar Disponibilidad Stock', 10, t.bod);
      }
      push('Agendar Demo', 14, t.asesor);
      push('Realizar Demo', 28, t.ejec);
      push('Enviar Propuesta', 20, t.asesor);
      push('Negociación', 48, t.ejec);
      if (t.type === 'loop_won') {
        push('Negociación', 36, t.ejec, 'Bucle de renegociación de descuento');
        push('Cerrar Ganado', 24, t.ejec);
      } else if (t.type === 'lost_negotiation') {
        push('Cerrar Perdido', 3, t.ejec, t.reason);
      } else {
        push('Cerrar Ganado', 40, t.ejec);
      }
    }

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

// =========================================================================
// 3. ORDER-TO-CASH (O2C)
// =========================================================================
function generateO2CCsv() {
  const templates = [
    { id: 'PED-2026-001', start: '2026-10-01 08:00:00', amount: 12500, vend: 'Ana Gómez', cred: 'Eduardo Vargas', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', cob: 'Mariana Garza', variant: 'happy' },
    { id: 'PED-2026-002', start: '2026-10-02 08:30:00', amount: 18400, vend: 'Luis Pérez', cred: 'Mónica Delgado', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Andrea Castro', cob: 'Valeria Ruiz', variant: 'bottleneck_logistics' },
    { id: 'PED-2026-003', start: '2026-10-03 09:00:00', amount: 9800, vend: 'Alejandro Castillo', cred: 'Eduardo Vargas', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', cob: 'Mariana Garza', variant: 'credit_delay' },
    { id: 'PED-2026-004', start: '2026-10-04 08:00:00', amount: 34000, vend: 'María Rodríguez', cred: 'Mónica Delgado', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Patricia López', cob: 'Esteban Cordero', variant: 'happy' },
    { id: 'PED-2026-005', start: '2026-10-05 08:30:00', amount: 15200, vend: 'Juan Martínez', cred: 'Eduardo Vargas', bod: 'Héctor Pineda', log: 'Óscar Campos', fac: 'Andrea Castro', cob: 'Fernando Ortiz', variant: 'happy' },
    { id: 'PED-2026-006', start: '2026-10-06 09:00:00', amount: 21000, vend: 'Ana Gómez', cred: 'Mónica Delgado', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', cob: 'Mariana Garza', variant: 'bottleneck_logistics' },
    { id: 'PED-2026-007', start: '2026-10-07 08:15:00', amount: 27600, vend: 'Carlos Mendoza', cred: 'Eduardo Vargas', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Patricia López', cob: 'Daniela Mejía', variant: 'rework_billing' },
    { id: 'PED-2026-008', start: '2026-10-08 08:45:00', amount: 16900, vend: 'Luis Pérez', cred: 'Mónica Delgado', bod: 'Héctor Pineda', log: 'Óscar Campos', fac: 'Andrea Castro', cob: 'Valeria Ruiz', variant: 'happy' },
    { id: 'PED-2026-009', start: '2026-10-09 09:15:00', amount: 41200, vend: 'Elena Silva', cred: 'Eduardo Vargas', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', cob: 'Esteban Cordero', variant: 'happy' },
    { id: 'PED-2026-010', start: '2026-10-10 08:00:00', amount: 19300, vend: 'Alejandro Castillo', cred: 'Mónica Delgado', bod: 'Jorge Morales', log: 'Javier Treviño', fac: 'Andrea Castro', cob: 'Fernando Ortiz', variant: 'bottleneck_logistics' },
    { id: 'PED-2026-011', start: '2026-10-11 08:30:00', amount: 24800, vend: 'María Rodríguez', cred: 'Eduardo Vargas', bod: 'Carlos Ramírez', log: 'Roberto Flores', fac: 'Patricia López', cob: 'Mariana Garza', variant: 'happy' },
    { id: 'PED-2026-012', start: '2026-10-12 09:00:00', amount: 31500, vend: 'Juan Martínez', cred: 'Mónica Delgado', bod: 'Héctor Pineda', log: 'Óscar Campos', fac: 'Andrea Castro', cob: 'Valeria Ruiz', variant: 'credit_delay' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    push('1. Pedido Registrado en Ventas', 0, t.vend);
    if (t.variant === 'credit_delay') {
      push('2. Pedido Aprobado por Crédito', 14, t.cred, 'Demora por validación de cartera vencida');
    } else {
      push('2. Pedido Aprobado por Crédito', 1.2, t.cred);
    }

    push('3. Surtido y Picking en WMS', 2, t.bod);

    if (t.variant === 'bottleneck_logistics') {
      push('4. Despacho y Transporte en Logística', 26, t.log, 'Cuello de botella en despacho logístico');
    } else {
      push('4. Despacho y Transporte en Logística', 3.5, t.log);
    }

    if (t.variant === 'rework_billing') {
      push('5. Factura DTE Emitida en CxC', 1, t.fac, 'Error de datos fiscales: refacturación requerida');
      push('5. Factura DTE Emitida en CxC', 4, t.fac, 'Re-trabajo en emisión de factura DTE');
    } else {
      push('5. Factura DTE Emitida en CxC', 1, t.fac);
    }

    push('6. Cobro Liquidado en Caja/Tesorería', 2.5, t.cob);

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

// =========================================================================
// 4. PROCURE-TO-PAY (P2P)
// =========================================================================
function generateP2PCsv() {
  const templates = [
    { id: 'OC-2026-001', start: '2026-09-15 08:00:00', amount: 28500, req: 'Carlos Ramírez', comp: 'Laura Vega', apr: 'Eduardo Vargas', bod: 'Carlos Ramírez', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-002', start: '2026-09-16 08:30:00', amount: 64000, req: 'Héctor Pineda', comp: 'Diego Herrera', apr: 'Mónica Delgado', bod: 'Jorge Morales', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'three_way_mismatch' },
    { id: 'OC-2026-003', start: '2026-09-17 09:00:00', amount: 15800, req: 'Jorge Morales', comp: 'Sofía Navarro', apr: 'Eduardo Vargas', bod: 'Carlos Ramírez', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-004', start: '2026-09-18 08:15:00', amount: 84500, req: 'Óscar Campos', comp: 'Laura Vega', apr: 'Mónica Delgado', bod: 'Jorge Morales', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'approval_loop' },
    { id: 'OC-2026-005', start: '2026-09-19 08:45:00', amount: 19200, req: 'Carlos Ramírez', comp: 'Diego Herrera', apr: 'Eduardo Vargas', bod: 'Héctor Pineda', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-006', start: '2026-09-20 09:00:00', amount: 43000, req: 'Héctor Pineda', comp: 'Sofía Navarro', apr: 'Mónica Delgado', bod: 'Carlos Ramírez', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'late_reception' },
    { id: 'OC-2026-007', start: '2026-09-21 08:30:00', amount: 31400, req: 'Jorge Morales', comp: 'Laura Vega', apr: 'Eduardo Vargas', bod: 'Jorge Morales', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-008', start: '2026-09-22 08:00:00', amount: 52600, req: 'Valeria Ruiz', comp: 'Diego Herrera', apr: 'Mónica Delgado', bod: 'Héctor Pineda', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'three_way_mismatch' },
    { id: 'OC-2026-009', start: '2026-09-23 09:15:00', amount: 22900, req: 'Carlos Ramírez', comp: 'Sofía Navarro', apr: 'Eduardo Vargas', bod: 'Carlos Ramírez', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-010', start: '2026-09-24 08:30:00', amount: 71800, req: 'Óscar Campos', comp: 'Laura Vega', apr: 'Mónica Delgado', bod: 'Jorge Morales', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'late_reception' },
    { id: 'OC-2026-011', start: '2026-09-25 08:00:00', amount: 17500, req: 'Héctor Pineda', comp: 'Diego Herrera', apr: 'Eduardo Vargas', bod: 'Héctor Pineda', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-012', start: '2026-09-26 09:00:00', amount: 39600, req: 'Jorge Morales', comp: 'Sofía Navarro', apr: 'Mónica Delgado', bod: 'Carlos Ramírez', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'approval_loop' },
    // Variantes estilo Celonis: Compra Maverick (sin Requisición), Cambio de Precio Post-OC, Factura antes de Recepción
    { id: 'OC-2026-013', start: '2026-09-26 10:30:00', amount: 26400, req: 'Carlos Ramírez', comp: 'Laura Vega', apr: 'Eduardo Vargas', bod: 'Carlos Ramírez', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'maverick_no_pr' },
    { id: 'OC-2026-014', start: '2026-09-27 08:15:00', amount: 34200, req: 'Héctor Pineda', comp: 'Diego Herrera', apr: 'Mónica Delgado', bod: 'Jorge Morales', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'maverick_no_pr' },
    { id: 'OC-2026-015', start: '2026-09-27 11:00:00', amount: 18900, req: 'Jorge Morales', comp: 'Sofía Navarro', apr: 'Eduardo Vargas', bod: 'Héctor Pineda', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'maverick_no_pr' },
    { id: 'OC-2026-016', start: '2026-09-28 08:00:00', amount: 58300, req: 'Carlos Ramírez', comp: 'Laura Vega', apr: 'Mónica Delgado', bod: 'Carlos Ramírez', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'price_change' },
    { id: 'OC-2026-017', start: '2026-09-28 10:00:00', amount: 47100, req: 'Óscar Campos', comp: 'Diego Herrera', apr: 'Eduardo Vargas', bod: 'Jorge Morales', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'price_change' },
    { id: 'OC-2026-018', start: '2026-09-29 08:30:00', amount: 41200, req: 'Héctor Pineda', comp: 'Sofía Navarro', apr: 'Mónica Delgado', bod: 'Carlos Ramírez', cxp: 'Gabriela Solís', tes: 'Esteban Cordero', variant: 'price_change' },
    { id: 'OC-2026-019', start: '2026-09-29 14:00:00', amount: 29800, req: 'Jorge Morales', comp: 'Laura Vega', apr: 'Eduardo Vargas', bod: 'Héctor Pineda', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'OC-2026-020', start: '2026-09-30 09:00:00', amount: 24500, req: 'Carlos Ramírez', comp: 'Diego Herrera', apr: 'Eduardo Vargas', bod: 'Carlos Ramírez', cxp: 'Ricardo Paredes', tes: 'Mariana Garza', variant: 'invoice_before_grn' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    if (t.variant !== 'maverick_no_pr') {
      push('1. Requisición de Compra', 0, t.req);
      push('2. Cotización y Orden de Compra', 4, t.comp);
    } else {
      push('2. Cotización y Orden de Compra', 0, t.comp, 'Compra Maverick: OC emitida sin Requisición previa');
    }

    push('3. Aprobación Presupuestal', 6, t.apr);

    if (t.variant === 'approval_loop') {
      push('3. Aprobación Presupuestal', 18, t.apr, 'Re-trabajo: excede presupuesto, requiere recotización');
    }

    if (t.variant === 'price_change') {
      push('Cambio de Precio Post-OC', 24, t.comp, 'Modificación de precio tras emitir OC (+demora)');
      push('4. Recepción de Mercancía en Bodega', 32, t.bod, 'Demora por renegociación de precio con proveedor');
    } else if (t.variant === 'invoice_before_grn') {
      push('5. Validación 3-Way Match (CxP)', 8, t.cxp, 'Factura recibida antes de recepción física en bodega');
      push('4. Recepción de Mercancía en Bodega', 14, t.bod);
    } else if (t.variant === 'late_reception') {
      push('4. Recepción de Mercancía en Bodega', 52, t.bod, 'Demora crítica en entrega de proveedor');
    } else {
      push('4. Recepción de Mercancía en Bodega', 16, t.bod);
    }

    if (t.variant === 'three_way_mismatch') {
      push('Discrepancia 3-Way Match', 8, t.cxp, 'Diferencia entre OC, recepción y factura proveedor');
      push('5. Validación 3-Way Match (CxP)', 16, t.cxp, 'Ajuste por nota de crédito del proveedor');
    } else if (t.variant !== 'invoice_before_grn') {
      push('5. Validación 3-Way Match (CxP)', 4, t.cxp);
    }

    push('6. Pago a Proveedor en Tesorería', 12, t.tes);

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

// =========================================================================
// 5. INVENTARIO / BODEGA Y MERMAS (WMS)
// =========================================================================
function generateWmsCsv() {
  const templates = [
    { id: 'WMS-2026-001', start: '2026-09-10 07:30:00', amount: 14200, bod: 'Carlos Ramírez', log: 'Roberto Flores', sucBod: 'Héctor Pineda', cont: 'Ricardo Paredes', apr: 'Eduardo Vargas', variant: 'happy' },
    { id: 'WMS-2026-002', start: '2026-09-11 08:00:00', amount: 8600, bod: 'Jorge Morales', log: 'Javier Treviño', sucBod: 'Héctor Pineda', cont: 'Gabriela Solís', apr: 'Mónica Delgado', variant: 'merma_critica' },
    { id: 'WMS-2026-003', start: '2026-09-12 07:45:00', amount: 21500, bod: 'Carlos Ramírez', log: 'Roberto Flores', sucBod: 'Óscar Campos', cont: 'Ricardo Paredes', apr: 'Eduardo Vargas', variant: 'happy' },
    { id: 'WMS-2026-004', start: '2026-09-13 08:15:00', amount: 11900, bod: 'Jorge Morales', log: 'Javier Treviño', sucBod: 'Héctor Pineda', cont: 'Gabriela Solís', apr: 'Mónica Delgado', variant: 'recount_loop' },
    { id: 'WMS-2026-005', start: '2026-09-14 07:30:00', amount: 18700, bod: 'Carlos Ramírez', log: 'Roberto Flores', sucBod: 'Óscar Campos', cont: 'Ricardo Paredes', apr: 'Eduardo Vargas', variant: 'happy' },
    { id: 'WMS-2026-006', start: '2026-09-15 08:00:00', amount: 9400, bod: 'Héctor Pineda', log: 'Óscar Campos', sucBod: 'Héctor Pineda', cont: 'Gabriela Solís', apr: 'Mónica Delgado', variant: 'merma_critica' },
    { id: 'WMS-2026-007', start: '2026-09-16 07:45:00', amount: 26300, bod: 'Jorge Morales', log: 'Javier Treviño', sucBod: 'Héctor Pineda', cont: 'Ricardo Paredes', apr: 'Eduardo Vargas', variant: 'quarantine_delay' },
    { id: 'WMS-2026-008', start: '2026-09-17 08:00:00', amount: 16400, bod: 'Carlos Ramírez', log: 'Roberto Flores', sucBod: 'Óscar Campos', cont: 'Gabriela Solís', apr: 'Mónica Delgado', variant: 'happy' },
    { id: 'WMS-2026-009', start: '2026-09-18 08:30:00', amount: 13100, bod: 'Jorge Morales', log: 'Javier Treviño', sucBod: 'Héctor Pineda', cont: 'Ricardo Paredes', apr: 'Eduardo Vargas', variant: 'recount_loop' },
    { id: 'WMS-2026-010', start: '2026-09-19 07:30:00', amount: 19800, bod: 'Carlos Ramírez', log: 'Roberto Flores', sucBod: 'Óscar Campos', cont: 'Gabriela Solís', apr: 'Mónica Delgado', variant: 'happy' },
    { id: 'WMS-2026-011', start: '2026-09-20 08:00:00', amount: 7200, bod: 'Héctor Pineda', log: 'Óscar Campos', sucBod: 'Héctor Pineda', cont: 'Ricardo Paredes', apr: 'Eduardo Vargas', variant: 'merma_critica' },
    { id: 'WMS-2026-012', start: '2026-09-21 08:15:00', amount: 22400, bod: 'Jorge Morales', log: 'Javier Treviño', sucBod: 'Héctor Pineda', cont: 'Gabriela Solís', apr: 'Mónica Delgado', variant: 'happy' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    push('1. Ingreso y Etiquetado WMS', 0, t.bod);

    if (t.variant === 'quarantine_delay') {
      push('2. Control de Calidad y Put-Away', 28, t.bod, 'Lote retenido en cuarentena por inspección');
    } else {
      push('2. Control de Calidad y Put-Away', 3, t.bod);
    }

    push('3. Conteo Cíclico de Stock', 12, t.bod);

    if (t.variant === 'recount_loop') {
      push('3. Conteo Cíclico de Stock', 10, t.sucBod, 'Re-conteo obligatorio por diferencia física vs sistema');
    }

    if (t.variant === 'merma_critica') {
      push('4. Registro de Merma / Daño', 4, t.sucBod, 'Merma crítica por producto dañado o caducado');
      push('5. Aprobación Baja y Ajuste Contable', 12, t.apr, 'Ajuste de merma contabilizado en pérdidas');
      push('6. Valuación de Inventario Actualizada', 4, t.cont);
    } else {
      push('4. Reabastecimiento ROP / Traslado', 5, t.log);
      push('5. Recepción en Sucursal', 6, t.sucBod);
      push('6. Valuación de Inventario Actualizada', 3, t.cont);
    }

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

// =========================================================================
// 6. RECORD-TO-REPORT (R2R)
// =========================================================================
function generateR2RCsv() {
  const templates = [
    { id: 'CIE-2026-001', start: '2026-09-25 08:00:00', amount: 145000, caj: 'Valeria Ruiz', bod: 'Carlos Ramírez', cont: 'Ricardo Paredes', tes: 'Mariana Garza', ctrl: 'Eduardo Vargas', variant: 'happy' },
    { id: 'CIE-2026-002', start: '2026-09-26 08:30:00', amount: 182000, caj: 'Fernando Ortiz', bod: 'Jorge Morales', cont: 'Gabriela Solís', tes: 'Esteban Cordero', ctrl: 'Mónica Delgado', variant: 'bank_diff' },
    { id: 'CIE-2026-003', start: '2026-09-27 08:00:00', amount: 128000, caj: 'Daniela Mejía', bod: 'Carlos Ramírez', cont: 'Ricardo Paredes', tes: 'Mariana Garza', ctrl: 'Eduardo Vargas', variant: 'happy' },
    { id: 'CIE-2026-004', start: '2026-09-28 08:15:00', amount: 215000, caj: 'Valeria Ruiz', bod: 'Héctor Pineda', cont: 'Gabriela Solís', tes: 'Esteban Cordero', ctrl: 'Mónica Delgado', variant: 'adjustment_loop' },
    { id: 'CIE-2026-005', start: '2026-09-29 08:00:00', amount: 164000, caj: 'Fernando Ortiz', bod: 'Jorge Morales', cont: 'Ricardo Paredes', tes: 'Mariana Garza', ctrl: 'Eduardo Vargas', variant: 'happy' },
    { id: 'CIE-2026-006', start: '2026-09-30 08:30:00', amount: 198000, caj: 'Daniela Mejía', bod: 'Carlos Ramírez', cont: 'Gabriela Solís', tes: 'Esteban Cordero', ctrl: 'Mónica Delgado', variant: 'tax_delay' },
    { id: 'CIE-2026-007', start: '2026-10-01 08:00:00', amount: 151000, caj: 'Valeria Ruiz', bod: 'Jorge Morales', cont: 'Ricardo Paredes', tes: 'Mariana Garza', ctrl: 'Eduardo Vargas', variant: 'happy' },
    { id: 'CIE-2026-008', start: '2026-10-02 08:15:00', amount: 173000, caj: 'Fernando Ortiz', bod: 'Héctor Pineda', cont: 'Gabriela Solís', tes: 'Esteban Cordero', ctrl: 'Mónica Delgado', variant: 'bank_diff' },
    { id: 'CIE-2026-009', start: '2026-10-03 08:00:00', amount: 139000, caj: 'Daniela Mejía', bod: 'Carlos Ramírez', cont: 'Ricardo Paredes', tes: 'Mariana Garza', ctrl: 'Eduardo Vargas', variant: 'happy' },
    { id: 'CIE-2026-010', start: '2026-10-04 08:30:00', amount: 204000, caj: 'Valeria Ruiz', bod: 'Jorge Morales', cont: 'Gabriela Solís', tes: 'Esteban Cordero', ctrl: 'Mónica Delgado', variant: 'adjustment_loop' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    push('1. Corte de Cajas y Arqueos', 0, t.caj);
    push('2. Cierre de Valuación de Inventarios', 4, t.bod);
    push('3. Registro de Pólizas y Depreciaciones', 6, t.cont);

    if (t.variant === 'bank_diff') {
      push('4. Conciliación Bancaria', 22, t.tes, 'Partida en tránsito sin identificar en banco');
    } else {
      push('4. Conciliación Bancaria', 5, t.tes);
    }

    if (t.variant === 'tax_delay') {
      push('5. Revisión Fiscal (IVA / ISR)', 26, t.cont, 'Demora por validación de DTE y retenciones');
    } else {
      push('5. Revisión Fiscal (IVA / ISR)', 6, t.cont);
    }

    if (t.variant === 'adjustment_loop') {
      push('6. Revisión y Ajuste de Contraloría', 8, t.ctrl, 'Observación de auditoría: reclasificar gasto');
      push('6. Revisión y Ajuste de Contraloría', 12, t.ctrl, 'Re-trabajo en ajuste de cierre contable');
    } else {
      push('6. Revisión y Ajuste de Contraloría', 4, t.ctrl);
    }

    push('7. Emisión de Estados Financieros', 4, t.cont);

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

// =========================================================================
// 7. NÓMINA Y RRHH (HIRE-TO-RETIRE)
// =========================================================================
function generateH2RCsv() {
  const templates = [
    { id: 'NOM-2026-001', start: '2026-09-12 08:00:00', amount: 48500, rrhhOp: 'Raúl Fuentes', supSuc: 'Alejandro Castillo', rrhhCen: 'Claudia Serrano', cont: 'Ricardo Paredes', ctrl: 'Eduardo Vargas', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'NOM-2026-002', start: '2026-09-13 08:30:00', amount: 52100, rrhhOp: 'Raúl Fuentes', supSuc: 'Valeria Ruiz', rrhhCen: 'Lucía Benítez', cont: 'Gabriela Solís', ctrl: 'Mónica Delgado', tes: 'Esteban Cordero', variant: 'recalc_loop' },
    { id: 'NOM-2026-003', start: '2026-09-14 08:00:00', amount: 46800, rrhhOp: 'Raúl Fuentes', supSuc: 'Alejandro Castillo', rrhhCen: 'Claudia Serrano', cont: 'Ricardo Paredes', ctrl: 'Eduardo Vargas', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'NOM-2026-004', start: '2026-09-15 08:15:00', amount: 55400, rrhhOp: 'Raúl Fuentes', supSuc: 'Fernando Ortiz', rrhhCen: 'Lucía Benítez', cont: 'Gabriela Solís', ctrl: 'Mónica Delgado', tes: 'Esteban Cordero', variant: 'incident_reject' },
    { id: 'NOM-2026-005', start: '2026-09-16 08:00:00', amount: 49200, rrhhOp: 'Raúl Fuentes', supSuc: 'Alejandro Castillo', rrhhCen: 'Claudia Serrano', cont: 'Ricardo Paredes', ctrl: 'Eduardo Vargas', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'NOM-2026-006', start: '2026-09-17 08:30:00', amount: 53800, rrhhOp: 'Raúl Fuentes', supSuc: 'Valeria Ruiz', rrhhCen: 'Lucía Benítez', cont: 'Gabriela Solís', ctrl: 'Mónica Delgado', tes: 'Esteban Cordero', variant: 'bank_delay' },
    { id: 'NOM-2026-007', start: '2026-09-18 08:00:00', amount: 50600, rrhhOp: 'Raúl Fuentes', supSuc: 'Fernando Ortiz', rrhhCen: 'Claudia Serrano', cont: 'Ricardo Paredes', ctrl: 'Eduardo Vargas', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'NOM-2026-008', start: '2026-09-19 08:15:00', amount: 56900, rrhhOp: 'Raúl Fuentes', supSuc: 'Alejandro Castillo', rrhhCen: 'Lucía Benítez', cont: 'Gabriela Solís', ctrl: 'Mónica Delgado', tes: 'Esteban Cordero', variant: 'recalc_loop' },
    { id: 'NOM-2026-009', start: '2026-09-20 08:00:00', amount: 47900, rrhhOp: 'Raúl Fuentes', supSuc: 'Valeria Ruiz', rrhhCen: 'Claudia Serrano', cont: 'Ricardo Paredes', ctrl: 'Eduardo Vargas', tes: 'Mariana Garza', variant: 'happy' },
    { id: 'NOM-2026-010', start: '2026-09-21 08:30:00', amount: 54300, rrhhOp: 'Raúl Fuentes', supSuc: 'Fernando Ortiz', rrhhCen: 'Lucía Benítez', cont: 'Gabriela Solís', ctrl: 'Mónica Delgado', tes: 'Esteban Cordero', variant: 'incident_reject' }
  ];

  const cases = templates.map(t => {
    let h = 0;
    const evs = [];
    const push = (activity, dh, resource, lostReason = '') => {
      h += dh;
      evs.push({ activity, timestamp: addHours(t.start, h), resource, lostReason });
    };

    push('1. Registro de Asistencia e Incidencias (Bodega)', 0, t.rrhhOp);
    push('2. Reporte de Comisiones y Turnos (Sucursal)', 4, t.supSuc);
    push('3. Cálculo de Prenómina y Cargas Sociales', 6, t.rrhhCen);

    if (t.variant === 'recalc_loop') {
      push('3. Cálculo de Prenómina y Cargas Sociales', 12, t.rrhhCen, 'Re-cálculo por horas extra no reportadas a tiempo');
    }

    if (t.variant === 'incident_reject') {
      push('Observación en Auditoría Laboral', 6, t.cont, 'Diferencia en retención ISSS/AFP/ISR detectada');
      push('4. Auditoría Contable y Fiscal de Nómina', 10, t.cont, 'Corrección de cálculo patronal');
    } else {
      push('4. Auditoría Contable y Fiscal de Nómina', 5, t.cont);
    }

    push('5. Aprobación de Nómina (Contraloría)', 4, t.ctrl);

    if (t.variant === 'bank_delay') {
      push('6. Dispersión Bancaria de Nómina', 24, t.tes, 'Demora en autorización de lote bancario');
    } else {
      push('6. Dispersión Bancaria de Nómina', 3, t.tes);
    }

    push('7. Timbrado y Entrega de Boletas', 2, t.rrhhCen);

    return { caseId: t.id, amount: t.amount, events: evs };
  });

  return buildCsvFromCases(cases);
}

export const FALLBACK_E2E_CSV = generateE2ECsv();
export const FALLBACK_CRM_CSV = generateCrmCsv();
export const FALLBACK_O2C_CSV = generateO2CCsv();
export const FALLBACK_P2P_CSV = generateP2PCsv();
export const FALLBACK_WMS_CSV = generateWmsCsv();
export const FALLBACK_R2R_CSV = generateR2RCsv();
export const FALLBACK_H2R_CSV = generateH2RCsv();

export const BUSINESS_CYCLES = [
  {
    id: 'e2e',
    name: 'Ciclo Completo (End-to-End)',
    shortName: 'End-to-End',
    icon: '🏢',
    description: 'Flujo integral de la empresa: CRM ➔ Compras ➔ Bodega ➔ Logística ➔ Facturación ➔ Tesorería ➔ Contabilidad.',
    csv: FALLBACK_E2E_CSV,
    deviations: [
      {
        key: 'stockout',
        icon: '📦',
        color: 'amber',
        label: 'Quiebre de Stock / Compra Urgente',
        desc: 'Requirió reabastecimiento urgente en cadena.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('quiebre'))
      },
      {
        key: 'logistics',
        icon: '⏳',
        color: 'rose',
        label: 'Cuello de Botella Logístico',
        desc: 'Superó el SLA en despacho y entrega.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('cuello de botella'))
      },
      {
        key: 'credit',
        icon: '⛔',
        color: 'rose',
        label: 'Retención por Crédito',
        desc: 'Pedido detenido por revisión de límite crediticio.',
        match: (events) => events.some(e => e.activity.includes('Crédito Excepcional') || (e.lostReason || '').toLowerCase().includes('crédito'))
      },
      {
        key: 'rework',
        icon: '🔄',
        color: 'purple',
        label: 'Re-trabajo en Póliza Contable',
        desc: 'Póliza corregida o reprocesada más de una vez.',
        match: (events) => events.filter(e => e.activity.includes('Póliza Contable')).length > 1
      }
    ]
  },
  {
    id: 'crm',
    name: 'Proceso Comercial CRM (Synex Cloud)',
    shortName: 'CRM (Synex Cloud)',
    icon: '💼',
    description: 'Embudo comercial completo: Lead ➔ Calificación ➔ Cotización ➔ Demo ➔ Negociación ➔ Cierre.',
    csv: FALLBACK_CRM_CSV,
    deviations: [
      {
        key: 'rejectedQuote',
        icon: '⚠️',
        color: 'amber',
        label: 'No aceptó cotización',
        desc: 'Prospecto rechazó la cotización enviada.',
        match: (events) => events.some(e => e.activity.toLowerCase().includes('no acept'))
      },
      {
        key: 'lostNegotiation',
        icon: '⛔',
        color: 'rose',
        label: 'Perdido en Negociación',
        desc: 'Venta perdida tras llegar a etapa de negociación.',
        match: (events) =>
          events.some(e => e.activity === 'Cerrar Perdido') &&
          !events.some(e => e.activity.toLowerCase().includes('no acept'))
      },
      {
        key: 'loopRework',
        icon: '🔄',
        color: 'purple',
        label: 'Bucle de Negociación',
        desc: 'Negociación repetida más de una vez (re-trabajo).',
        match: (events) => events.filter(e => e.activity === 'Negociación' || e.activity === 'Negociacion').length > 1
      }
    ]
  },
  {
    id: 'o2c',
    name: 'Order-to-Cash (O2C)',
    shortName: 'Order-to-Cash (O2C)',
    icon: '🏭',
    description: 'Ciclo de ventas y cobro: Pedido ➔ Crédito ➔ Picking WMS ➔ Despacho ➔ Facturación DTE ➔ Tesorería.',
    csv: FALLBACK_O2C_CSV,
    deviations: [
      {
        key: 'logisticsBottleneck',
        icon: '⏳',
        color: 'rose',
        label: 'Demora en Despacho Logístico',
        desc: 'Superó el SLA de preparación y transporte.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('cuello') || (e.lostReason || '').toLowerCase().includes('despacho'))
      },
      {
        key: 'creditDelay',
        icon: '⚠️',
        color: 'amber',
        label: 'Retraso en Aprobación de Crédito',
        desc: 'Pedido detenido por revisión de cartera vencida.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('cartera') || (e.lostReason || '').toLowerCase().includes('crédito'))
      },
      {
        key: 'billingRework',
        icon: '🔄',
        color: 'purple',
        label: 'Refacturación DTE (Re-trabajo)',
        desc: 'Factura emitida más de una vez por error fiscal.',
        match: (events) => events.filter(e => e.activity.toLowerCase().includes('factura')).length > 1
      }
    ]
  },
  {
    id: 'p2p',
    name: 'Procure-to-Pay (P2P)',
    shortName: 'Procure-to-Pay (P2P)',
    icon: '🛒',
    description: 'Ciclo de compras y pagos: Requisición ➔ OC ➔ Aprobación ➔ Recepción Bodega ➔ 3-Way Match ➔ Pago.',
    csv: FALLBACK_P2P_CSV,
    deviations: [
      {
        key: 'maverickNoPr',
        icon: '⚡',
        color: 'amber',
        label: 'Compra Maverick (Sin Requisición)',
        desc: 'Orden de compra emitida omitiendo la requisición previa.',
        match: (events) => !events.some(e => e.activity.includes('Requisición'))
      },
      {
        key: 'priceChange',
        icon: '💲',
        color: 'rose',
        label: 'Cambio de Precio Post-OC',
        desc: 'Precio modificado tras emitir OC generando retraso en recepción.',
        match: (events) => events.some(e => e.activity.includes('Cambio de Precio'))
      },
      {
        key: 'threeWay',
        icon: '⛔',
        color: 'rose',
        label: 'Discrepancia 3-Way Match',
        desc: 'Diferencia entre OC, recepción física y factura.',
        match: (events) => events.some(e => e.activity.includes('Discrepancia') || (e.lostReason || '').toLowerCase().includes('diferencia'))
      },
      {
        key: 'lateReception',
        icon: '⏳',
        color: 'amber',
        label: 'Entrega Tardía de Proveedor',
        desc: 'Recepción en bodega excedió el lead time.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('demora crítica'))
      },
      {
        key: 'approvalLoop',
        icon: '🔄',
        color: 'purple',
        label: 'Bucle de Aprobación Presupuestal',
        desc: 'OC devuelta a recotización o doble aprobación.',
        match: (events) => events.filter(e => e.activity.includes('Aprobación Presupuestal')).length > 1
      }
    ]
  },
  {
    id: 'wms',
    name: 'Inventario / Bodega y Mermas',
    shortName: 'Inventario y Mermas',
    icon: '📦',
    description: 'Control WMS: Ingreso ➔ Calidad ➔ Conteo Cíclico ➔ Control de Mermas ➔ Reabastecimiento ROP.',
    csv: FALLBACK_WMS_CSV,
    deviations: [
      {
        key: 'merma',
        icon: '⛔',
        color: 'rose',
        label: 'Merma Crítica Detectada',
        desc: 'Producto dañado o caducado dado de baja contable.',
        match: (events) => events.some(e => e.activity.includes('Merma') || (e.lostReason || '').toLowerCase().includes('merma'))
      },
      {
        key: 'recount',
        icon: '🔄',
        color: 'purple',
        label: 'Re-conteo Cíclico (Diferencia)',
        desc: 'Diferencia física vs sistema obligó a recontar.',
        match: (events) => events.filter(e => e.activity.includes('Conteo Cíclico')).length > 1
      },
      {
        key: 'quarantine',
        icon: '⏳',
        color: 'amber',
        label: 'Cuarentena Prolongada',
        desc: 'Lote retenido en inspección de calidad.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('cuarentena'))
      }
    ]
  },
  {
    id: 'r2r',
    name: 'Record-to-Report (R2R)',
    shortName: 'Record-to-Report (R2R)',
    icon: '📊',
    description: 'Cierre contable: Corte de Cajas ➔ Valuación Inventarios ➔ Pólizas ➔ Conciliación ➔ Fiscal ➔ EEFF.',
    csv: FALLBACK_R2R_CSV,
    deviations: [
      {
        key: 'bankDiff',
        icon: '⚠️',
        color: 'amber',
        label: 'Diferencia en Conciliación Bancaria',
        desc: 'Partidas en tránsito sin identificar en banco.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('tránsito') || (e.lostReason || '').toLowerCase().includes('banco'))
      },
      {
        key: 'adjLoop',
        icon: '🔄',
        color: 'purple',
        label: 'Re-trabajo en Ajuste de Cierre',
        desc: 'Observación de Contraloría requirió reclasificación.',
        match: (events) => events.filter(e => e.activity.includes('Ajuste de Contraloría')).length > 1
      },
      {
        key: 'taxDelay',
        icon: '⏳',
        color: 'rose',
        label: 'Demora en Revisión Fiscal',
        desc: 'Retraso en validación de DTE y retenciones.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('retenciones'))
      }
    ]
  },
  {
    id: 'h2r',
    name: 'Nómina y RRHH (Hire-to-Retire)',
    shortName: 'Nómina y RRHH (H2R)',
    icon: '👥',
    description: 'Ciclo laboral: Asistencia e Incidencias ➔ Prenómina ➔ Auditoría Fiscal ➔ Aprobación ➔ Dispersión.',
    csv: FALLBACK_H2R_CSV,
    deviations: [
      {
        key: 'recalc',
        icon: '🔄',
        color: 'purple',
        label: 'Recálculo de Prenómina',
        desc: 'Horas extra o incidencias tardías forzaron recálculo.',
        match: (events) => events.filter(e => e.activity.includes('Prenómina')).length > 1
      },
      {
        key: 'auditObs',
        icon: '⛔',
        color: 'rose',
        label: 'Observación en Auditoría Laboral',
        desc: 'Diferencia detectada en retenciones ISSS/AFP/ISR.',
        match: (events) => events.some(e => e.activity.includes('Auditoría Laboral') || (e.lostReason || '').toLowerCase().includes('isss'))
      },
      {
        key: 'bankDelay',
        icon: '⏳',
        color: 'amber',
        label: 'Demora en Dispersión Bancaria',
        desc: 'Retraso en liberación del lote de pago en Tesorería.',
        match: (events) => events.some(e => (e.lostReason || '').toLowerCase().includes('lote bancario'))
      }
    ]
  }
];

export const CYCLE_MAP = Object.fromEntries(BUSINESS_CYCLES.map(c => [c.id, c]));

export function computeDateBounds(csvText, parseFn, colTimestamp = 'timestamp') {
  if (!csvText) return { startDate: '', endDate: '' };
  const rows = parseFn(csvText);
  let minD = null;
  let maxD = null;
  rows.forEach(r => {
    const raw = r[colTimestamp];
    if (raw) {
      const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T');
      const d = new Date(normalized);
      if (!isNaN(d.getTime())) {
        if (!minD || d < minD) minD = d;
        if (!maxD || d > maxD) maxD = d;
      }
    }
  });
  if (!minD || !maxD) return { startDate: '', endDate: '' };
  const fmt = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
  return { startDate: fmt(minD), endDate: fmt(maxD) };
}
