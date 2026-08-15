'use client';

import { useEffect, useState, use } from 'react';
import { supabase } from '../../lib/supabase';

export default function CatalogoComercio({ params }: { params: Promise<{ slug: string }> }) {
  // Desenvolver los parámetros de la URL
  const { slug } = use(params);

  const [comercio, setComercio] = useState<any>(null);
  const [productos, setProductos] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [pedido, setPedido] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function cargarDatosInquilino() {
      setCargando(true);
      setError(null);

      // 1. Buscamos la empresa en Supabase por su 'slug' (ej: /gomac)
      const { data: comercioData, error: comercioError } = await supabase
        .from('comercios')
        .select('*')
        .eq('slug', slug)
        .single();

      if (comercioError || !comercioData) {
        setError('El comercio o catálogo solicitado no existe.');
        setCargando(false);
        return;
      }

      setComercio(comercioData);

      // 2. Buscamos SOLO los productos que le pertenecen a este comercio
      const { data: productosData, error: productosError } = await supabase
        .from('productos')
        .select('*')
        .eq('comercio_id', comercioData.id);

      if (productosError) {
        setError('Error al cargar el inventario.');
      } else {
        setProductos(productosData || []);
      }

      setCargando(false);
    }

    cargarDatosInquilino();
  }, [slug]);

  const agregarAlPedido = (producto: any) => {
    if (!pedido.some((p) => p.id === producto.id)) {
      setPedido([...pedido, producto]);
    }
  };

  const quitarDelPedido = (id: string) => {
    setPedido(pedido.filter((p) => p.id !== id));
  };

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const enviarWhatsApp = () => {
    if (!comercio?.telefono) return;
    
    let mensaje = `Hola *${comercio.nombre}*! Quisiera solicitar el siguiente presupuesto:\n\n`;
    pedido.forEach((item) => {
      mensaje += `- ${item.nombre} ($${item.precio})\n`;
    });
    const total = pedido.reduce((acc, item) => acc + Number(item.precio), 0);
    mensaje += `\n*Total estimado:* $${total}`;

    const url = `https://wa.me/${comercio.telefono}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  };

  if (cargando) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-blue-600 font-bold text-lg animate-pulse">
          Cargando catálogo personalizado...
        </div>
      </main>
    );
  }

  if (error || !comercio) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm border text-center max-w-md">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Comercio No Encontrado</h1>
          <p className="text-slate-600 mb-4">{error}</p>
          <a href="/" className="text-blue-600 hover:underline font-medium">Volver al inicio</a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 bg-slate-100">
      <div className="max-w-6xl mx-auto">
        {/* Encabezado Dinámico con Nombre del Cliente */}
        <header className="mb-8 text-center bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            {comercio.nombre}
          </h1>
          <p className="text-slate-600">Catálogo Digital de Productos</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Listado de Productos */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <input
                type="text"
                placeholder="Buscar en este catálogo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full px-4 py-2 mb-6 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800"
              />

              <h2 className="text-xl font-bold mb-4 text-slate-800 border-b pb-2">Inventario Disponible</h2>

              {productosFiltrados.length > 0 ? (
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
                            {agregado ? 'Agregado' : 'Agregar al pedido'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  No hay productos disponibles en este catálogo.
                </div>
              )}
            </div>
          </div>

          {/* Carrito de Pedido Lateral */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-6">
              <h2 className="text-xl font-bold mb-4 text-slate-800 border-b pb-2">Tu Pedido</h2>

              {pedido.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">
                  Seleccioná productos para enviar la cotización.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {pedido.map((item) => (
                      <div key={item.id} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border text-sm">
                        <div>
                          <p className="font-semibold text-slate-800">{item.nombre}</p>
                          <p className="text-emerald-600 font-medium">${item.precio}</p>
                        </div>
                        <button onClick={() => quitarDelPedido(item.id)} className="text-red-500 font-bold px-2 text-lg">
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between font-bold text-lg mb-4 text-slate-900">
                      <span>Total:</span>
                      <span className="text-emerald-600">
                        ${pedido.reduce((acc, item) => acc + Number(item.precio), 0)}
                      </span>
                    </div>

                    <button
                      onClick={enviarWhatsApp}
                      className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-sm"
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