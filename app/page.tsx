'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [productos, setProductos] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [pedido, setPedido] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function traerDatos() {
      const { data, error } = await supabase.from('productos').select('*');

      if (error) {
        setError(error.message);
      } else if (data) {
        setProductos(data);
      }
      setCargando(false);
    }

    traerDatos();
  }, []);

  // Función para agregar al pedido de WhatsApp
  const agregarAlPedido = (producto: any) => {
    if (!pedido.some((p) => p.id === producto.id)) {
      setPedido([...pedido, producto]);
    }
  };

  // Función para quitar del pedido
  const quitarDelPedido = (id: string) => {
    setPedido(pedido.filter((p) => p.id !== id));
  };

  // Filtrar productos según la barra de búsqueda
  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.descripcion.toLowerCase().includes(busqueda.toLowerCase())
  );

  // Enviar pedido por WhatsApp
  const enviarWhatsApp = () => {
    const numeroWhatsApp = '5493407400000'; // Reemplazá con tu número real si querés
    let mensaje = 'Hola! Quisiera solicitar el siguiente presupuesto mayorista:\n\n';
    pedido.forEach((item) => {
      mensaje += `- ${item.nombre} ($${item.precio})\n`;
    });
    const total = pedido.reduce((acc, item) => acc + Number(item.precio), 0);
    mensaje += `\nTotal estimado: $${total}`;

    const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  };

  return (
    <main className="min-h-screen p-6 bg-slate-100">
      <div className="max-w-6xl mx-auto">
        {/* Encabezado */}
        <header className="mb-8 text-center bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            GOMAC S.R.L. - Catálogo Mayorista
          </h1>
          <p className="text-slate-600">
            Fabricación y comercialización de partes de freno de alta calidad
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Listado de Productos (Ocupa 2 columnas) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              {/* Barra de búsqueda */}
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Buscar repuesto (ej: F100, campana, disco)..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800"
                />
              </div>

              <h2 className="text-xl font-bold mb-4 text-slate-800 border-b pb-2">Inventario Disponible</h2>

              {error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
                  <p className="font-bold">Error de conexión:</p>
                  <p>{error}</p>
                </div>
              ) : cargando ? (
                <div className="text-center py-12 text-blue-600 font-medium animate-pulse">
                  Cargando catálogo...
                </div>
              ) : productosFiltrados.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {productosFiltrados.map((producto) => {
                    const agregado = pedido.some((p) => p.id === producto.id);
                    return (
                      <div key={producto.id} className="border border-slate-200 p-4 rounded-xl hover:shadow-md transition-all bg-white flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 text-lg mb-1">{producto.nombre}</h3>
                          <p className="text-sm text-slate-600 mb-4">{producto.descripcion}</p>
                        </div>
                        <div>
                          <p className="text-emerald-600 font-bold text-xl mb-3">${producto.precio}</p>
                          <button
                            onClick={() => agregarAlPedido(producto)}
                            disabled={agregado}
                            className={`w-full py-2 rounded-lg font-medium transition-colors ${
                              agregado
                                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            {agregado ? 'Agregado al pedido' : 'Agregar al pedido'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  No se encontraron repuestos con ese nombre.
                </div>
              )}
            </div>
          </div>

          {/* Panel Lateral de Pedido / Cotización (Ocupa 1 columna) */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-6">
              <h2 className="text-xl font-bold mb-4 text-slate-800 border-b pb-2">Tu Pedido</h2>

              {pedido.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">
                  No hay repuestos seleccionados todavía. Hacé clic en "Agregar al pedido" en los productos que necesites.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {pedido.map((item) => (
                      <div key={item.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-sm">
                        <div className="pr-2">
                          <p className="font-semibold text-slate-800 line-clamp-1">{item.nombre}</p>
                          <p className="text-emerald-600 font-medium">${item.precio}</p>
                        </div>
                        <button
                          onClick={() => quitarDelPedido(item.id)}
                          className="text-red-500 hover:text-red-700 font-bold px-2 text-lg"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between font-bold text-lg mb-4 text-slate-900">
                      <span>Total estimado:</span>
                      <span className="text-emerald-600">
                        ${pedido.reduce((acc, item) => acc + Number(item.precio), 0)}
                      </span>
                    </div>

                    <button
                      onClick={enviarWhatsApp}
                      className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-sm flex items-center justify-center gap-2"
                    >
                      Enviar pedido por WhatsApp
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}