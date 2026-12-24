import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function WmsView() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterMode, setFilterMode] = useState('Todos'); // 'Todos' | 'mostrador' | 'rampa_bodega' | 'mixto' | 'logistica'
  const [actionMessage, setActionMessage] = useState('');

  const isMostradorTask = (t) => {
    if (!t) return false;
    return (
      t.deliveryMode === 'mostrador' ||
      (!t.shipmentTrackingCode && (
        /mostrador\s*\/\s*caja|retiro en sucursal/i.test(t.deliveryPoint || '') ||
        /mostrador\s*\/\s*retiro en sucursal/i.test(t.zone || '')
      ))
    );
  };

  const isRampaOnlyTask = (t) => Boolean(t && !isMostradorTask(t) && t.deliveryMode === 'rampa_bodega');

  const isMixtoTask = (t) => {
    if (!t || isMostradorTask(t) || t.deliveryMode === 'rampa_bodega') return false;
    return (
      t.deliveryMode === 'mixto' ||
      /rampa|mixto|menudeo en caja/i.test(t.zone || '') ||
      /rampa|menudeo en caja|andén bodega/i.test(t.deliveryPoint || '')
    );
  };

  const isRampaPickupTask = (t) => isMostradorTask(t) || isRampaOnlyTask(t) || isMixtoTask(t);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`/api/wms/tasks?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.error('Error fetching WMS tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 6000);
    const onFocus = () => fetchTasks();
    window.addEventListener('focus', onFocus);
    let channel;
    try {
      channel = new BroadcastChannel('nytex_sales_sync');
      channel.onmessage = () => fetchTasks();
    } catch (_) {}
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      if (channel) channel.close();
    };
  }, []);

  const handleAdvanceStatus = async (taskCode) => {
    try {
      const res = await fetch(`/api/wms/tasks/${taskCode}/advance`, {
        method: 'POST'
      });
      const result = await res.json();
      if (res.ok) {
        setActionMessage(result.message);
        setTimeout(() => setActionMessage(''), 6000);
        try {
          const channel = new BroadcastChannel('nytex_sales_sync');
          channel.postMessage({ type: 'ORDER_CREATED', time: Date.now() });
          channel.close();
        } catch (_) {}
        fetchTasks();
      } else {
        alert(result.error || 'Error al actualizar tarea');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filterMode === 'mostrador' && !isMostradorTask(t)) return false;
    if (filterMode === 'rampa_bodega' && !isRampaOnlyTask(t)) return false;
    if (filterMode === 'mixto' && !isMixtoTask(t)) return false;
    if (filterMode === 'logistica' && isRampaPickupTask(t)) return false;
    if (filterStatus === 'Todos') return true;
    return t.status === filterStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pendiente':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'En Picking':
        return 'bg-blue-100 text-blue-800 border-blue-300 animate-pulse';
      case 'Empacado':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Listo para Retiro en Bodega':
        return 'bg-amber-100 text-amber-900 border-amber-400';
      case 'Entregado en Rampa Bodega':
      case 'Entregado en Mostrador':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Listo para Despacho':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Cancelada':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getNextActionLabel = (task) => {
    const mostrador = isMostradorTask(task);
    const rampaPickup = isRampaPickupTask(task);
    switch (task.status) {
      case 'Pendiente':
        return '▶ Iniciar Picking';
      case 'En Picking':
        return '📦 Finalizar Empaque';
      case 'Empacado':
        return mostrador
          ? '🏪 Poner en Mostrador / Sucursal'
          : rampaPickup
            ? '🏪 Poner en Rampa Bodega'
            : '🚀 Liberar a Logística (Domicilio)';
      case 'Listo para Retiro en Bodega':
        return mostrador ? '✅ Confirmar Entrega en Mostrador' : '✅ Confirmar Entrega en Rampa';
      case 'Listo para Despacho':
        return '✅ En Manos de Logística';
      default:
        return 'Avanzar';
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#f4f7f9] overflow-hidden w-full">
      {/* Top Header */}
      <div className="flex flex-col border-b border-gray-200 px-6 py-4 bg-white sticky top-0 z-10 shrink-0 shadow-sm w-full">
        <div className="flex justify-between items-center">
          <div className="flex items-center text-lg text-gray-700">
            <span className="cursor-pointer hover:underline text-[#006EAD]" onClick={() => navigate('/portal')}>Portal</span>
            <span className="mx-2 text-gray-400">/</span>
            <span className="font-bold text-[#0A2540] flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs bg-emerald-100 text-emerald-800 font-bold rounded">Módulo [17]</span>
              NyTEX WMS (Warehouse Management)
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => navigate('/app/ventas')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              Ir a Ventas [1]
            </button>
            <button 
              onClick={() => navigate('/app/logistica')}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-md text-xs font-semibold shadow-sm transition"
            >
              Ir a Logística [7]
            </button>
            <button 
              onClick={fetchTasks}
              className="bg-[#006EAD] hover:bg-[#005587] text-white px-4 py-2 rounded-md text-sm font-bold shadow-sm transition"
            >
              ↻ Refrescar Tareas
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 text-gray-800 w-full space-y-6">
        {/* Banner de Mensaje de Acción / Automatización */}
        {actionMessage && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">⚡</span>
              <div>
                <p className="text-sm font-bold text-emerald-900">Integración de Circuito Activa</p>
                <p className="text-xs text-emerald-700">{actionMessage}</p>
              </div>
            </div>
            <button onClick={() => setActionMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-bold">✕ Cerrar</button>
          </div>
        )}

        {/* KPIs de Almacén */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Tareas Totales</span>
              <span className="block text-3xl font-extrabold text-[#0A2540]">{tasks.length}</span>
              <span className="text-xs text-gray-400">Órdenes de Surtido</span>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold">
              📋
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">En Picking Activo</span>
              <span className="block text-3xl font-extrabold text-blue-600">
                {tasks.filter(t => t.status === 'En Picking').length}
              </span>
              <span className="text-xs text-blue-500 font-semibold">En pasillos de racks</span>
            </div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-xl font-bold">
              🛒
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Retiro en Sucursal</span>
              <span className="block text-3xl font-extrabold text-amber-600">
                {tasks.filter(t => isRampaPickupTask(t) && t.status !== 'Cancelada').length}
              </span>
              <span className="text-xs text-amber-600 font-semibold">Mostrador / Rampa / Mixto</span>
            </div>
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-xl font-bold">
              🏭
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Listos / Entregados</span>
              <span className="block text-3xl font-extrabold text-emerald-600">
                {tasks.filter(t => t.status === 'Listo para Despacho' || t.status === 'Listo para Retiro en Bodega' || t.status === 'Entregado en Rampa Bodega' || t.status === 'Entregado en Mostrador').length}
              </span>
              <span className="text-xs text-emerald-500 font-semibold">En andén / rampa / mostrador</span>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-xl font-bold">
              🚛
            </div>
          </div>
        </div>

        {/* Filtros y Contenedor Principal */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between border-b border-gray-100 px-6 py-4 bg-gray-50/50 gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-gray-500 uppercase">Modalidad:</span>
              {[
                { id: 'Todos', label: 'Todas' },
                { id: 'mostrador', label: '🏪 Mostrador / Sucursal' },
                { id: 'rampa_bodega', label: '🏭 Rampa de Bodega' },
                { id: 'mixto', label: '📦 Mixto (Caja + Rampa)' },
                { id: 'logistica', label: '🚚 Envío a Domicilio' }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => setFilterMode(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterMode === m.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
              <span className="text-gray-300 mx-1">|</span>
              <span className="text-xs font-bold text-gray-500 uppercase">Estado:</span>
              {['Todos', 'Pendiente', 'En Picking', 'Empacado', 'Listo para Retiro en Bodega', 'Entregado en Rampa Bodega', 'Entregado en Mostrador', 'Listo para Despacho'].map(st => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterStatus === st 
                      ? 'bg-[#006EAD] text-white shadow-sm' 
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="text-xs text-gray-500">
              Mostrando <strong className="text-gray-800">{filteredTasks.length}</strong> tareas de almacén
            </div>
          </div>

          {/* Tabla de Tareas WMS */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3.5">Folio WMS</th>
                  <th className="px-6 py-3.5">Orden de Venta</th>
                  <th className="px-6 py-3.5">Cliente & Bodega</th>
                  <th className="px-6 py-3.5">Modalidad & Punto de Entrega Física</th>
                  <th className="px-6 py-3.5">Operador</th>
                  <th className="px-6 py-3.5 text-center">Estado WMS</th>
                  <th className="px-6 py-3.5 text-right">Acción de Circuito</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-400">Cargando tareas de almacén...</td>
                  </tr>
                ) : filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-400">No hay tareas en este estado.</td>
                  </tr>
                ) : (
                  filteredTasks.map(task => {
                    const mostrador = isMostradorTask(task);
                    const rampaOnly = isRampaOnlyTask(task);
                    const mixto = isMixtoTask(task);
                    const rampaPickup = mostrador || rampaOnly || mixto;
                    const shipDelivered = task.shipmentStatus === 'Entregado';
                    return (
                    <tr key={task.id} className="hover:bg-blue-50/40 transition">
                      <td className="px-6 py-4 font-mono font-bold text-[#006EAD]">
                        {task.taskCode}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-800">{task.orderCode}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-800">{task.clientName}</div>
                        <div className="text-xs text-gray-500">{task.warehouse}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold border ${
                            mostrador
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                              : rampaOnly
                              ? 'bg-indigo-50 text-indigo-900 border-indigo-300'
                              : mixto
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : 'bg-blue-50 text-blue-800 border-blue-200'
                          }`}>
                            {mostrador
                              ? '🏪 Entrega en Mostrador / Sucursal'
                              : rampaOnly
                              ? '🏭 Entregar en Rampa de Bodega (Retiro Total)'
                              : mixto
                              ? '📦 Despacho Mixto (Menudeo en Caja + Bultos Rampa Bodega)'
                              : '🚚 Envío a Domicilio (Logística)'}
                          </span>
                          <div className="text-xs text-gray-700 font-medium">
                            📍 {task.deliveryPoint || task.zone}
                          </div>
                          <span className="inline-block px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-[10px] font-mono text-gray-600">
                            {task.zone}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        👤 {task.operator}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(task.status)}`}>
                            {task.status}
                          </span>
                          {!rampaPickup && task.shipmentTrackingCode && (
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                              shipDelivered
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : task.shipmentStatus === 'Programado'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {shipDelivered ? '✓' : '🚚'} Logística ({task.shipmentTrackingCode}): {task.shipmentStatus}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 flex-wrap">
                          <button
                            onClick={() => setSelectedTask(task)}
                            className="px-2.5 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded"
                          >
                            Ver Ítems ({task.items ? task.items.length : 0})
                          </button>
                          {task.status === 'Cancelada' ? (
                            <span className="px-2.5 py-1 text-xs bg-rose-50 text-rose-700 border border-rose-200 font-bold rounded">
                              ✕ Cancelada
                            </span>
                          ) : rampaPickup ? (
                            (task.status === 'Entregado en Rampa Bodega' || task.status === 'Entregado en Mostrador') ? (
                              <span className="px-3 py-1 text-xs bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded">
                                ✓ {task.status}
                              </span>
                            ) : (
                              <button
                                onClick={() => handleAdvanceStatus(task.taskCode)}
                                className={`px-3 py-1 text-xs text-white font-bold rounded shadow-sm transition cursor-pointer ${
                                  task.status === 'Listo para Retiro en Bodega'
                                    ? 'bg-emerald-600 hover:bg-emerald-700'
                                    : mostrador
                                    ? 'bg-teal-600 hover:bg-teal-700'
                                    : rampaOnly
                                    ? 'bg-indigo-600 hover:bg-indigo-700'
                                    : 'bg-amber-600 hover:bg-amber-700'
                                }`}
                              >
                                {getNextActionLabel(task)}
                              </button>
                            )
                          ) : task.status !== 'Listo para Despacho' ? (
                            <button
                              onClick={() => handleAdvanceStatus(task.taskCode)}
                              className="px-3 py-1 text-xs bg-[#006EAD] hover:bg-[#005587] text-white font-bold rounded shadow-sm transition cursor-pointer"
                            >
                              {getNextActionLabel(task)}
                            </button>
                          ) : (
                            <button
                              onClick={() => navigate(`/app/logistica?order=${encodeURIComponent(task.orderCode)}`)}
                              className={`px-3 py-1 text-xs font-bold rounded shadow-sm transition cursor-pointer ${
                                shipDelivered
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              }`}
                            >
                              {shipDelivered
                                ? `✓ Entregado (${task.shipmentTrackingCode}) ➔`
                                : task.shipmentTrackingCode
                                  ? `Despachar en Logística (${task.shipmentTrackingCode}) ➔`
                                  : 'Ver en Logística ➔'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal de Ítems a Pickear */}
        {selectedTask && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">Lista de Picking - {selectedTask.taskCode}</h3>
                  <p className="text-xs text-gray-500">Orden asociada: {selectedTask.orderCode} | Cliente: {selectedTask.clientName}</p>
                </div>
                <button onClick={() => setSelectedTask(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">✕</button>
              </div>

              <div className={`p-3 rounded-lg border text-xs space-y-1 ${
                isMostradorTask(selectedTask)
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : isRampaOnlyTask(selectedTask)
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-950'
                  : isMixtoTask(selectedTask)
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-blue-50 border-blue-200 text-blue-950'
              }`}>
                <div className="font-bold">
                  {isMostradorTask(selectedTask)
                    ? '🏪 Entrega en Mostrador / Sucursal — Retiro presencial en sucursal (NO envío a domicilio)'
                    : isRampaOnlyTask(selectedTask)
                    ? '🏭 Entregar en Rampa de Bodega — Retiro Total en Bodega (NO envío a domicilio)'
                    : isMixtoTask(selectedTask)
                    ? '📦 Despacho Mixto — Retiro en Rampa Bodega (NO envío a domicilio)'
                    : '🚚 Envío por Logística (Despacho a Domicilio)'}
                </div>
                <div>
                  <strong>Punto de Entrega Física:</strong> {selectedTask.deliveryPoint || selectedTask.zone}
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {selectedTask.items && selectedTask.items.length > 0 ? (
                  selectedTask.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm">
                      <div>
                        <div className="font-bold text-gray-800">{it.description || it.sku}</div>
                        <div className="text-xs font-mono text-gray-400">SKU: {it.sku}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-extrabold text-[#006EAD]">{it.quantity} unidades</div>
                        <div className="text-xs text-emerald-600 font-semibold">✓ Ubicación confirmada</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-400 text-center py-4">No hay ítems registrados en esta tarea.</p>
                )}
              </div>

              <div className="flex justify-end pt-3 border-t">
                <button
                  onClick={() => setSelectedTask(null)}
                  className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
