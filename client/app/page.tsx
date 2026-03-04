import React from "react";
import Link from "next/link";
import { Button } from "../components/ui/Button";
import {
  Cpu, Printer, Wrench, PlayCircle, Layers, CheckCircle,
  Zap, Rocket, Lightbulb, MapPin, Mail, Phone, ChevronRight
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#020817] text-white flex flex-col font-sans selection:bg-blue-500/30 overflow-x-hidden">

      {/* --- NAVBAR --- */}
      <header className="px-6 py-4 flex justify-between items-center fixed w-full top-0 z-50 bg-[#020817]/80 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20 text-xl">
            F
          </div>
          <span className="text-xl font-extrabold tracking-tight hidden sm:block">FabLab Manager</span>
        </div>

        {/* Nav Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#inicio" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Inicio</Link>
          <Link href="#nosotros" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Nosotros</Link>
          <Link href="#servicios" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Capacidades</Link>
          <Link href="#proceso" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Proceso</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/5 transition-all text-sm h-10">Iniciar Sesión</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 text-sm h-10 px-6 rounded-full">Crear Cuenta</Button>
          </Link>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      <main className="flex-1 flex flex-col pt-24" id="inicio">
        <section className="relative px-4 py-28 md:py-40 flex flex-col items-center justify-center text-center overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] -z-10 pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] -z-10 pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-blue-300 mb-8 backdrop-blur-sm shadow-sm hover:bg-white/10 transition-colors">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" /> Plataforma Integrada de Laboratorios 2026
          </div>

          <h1 className="text-5xl md:text-8xl font-black mb-6 tracking-tighter max-w-5xl leading-[1.1]">
            El motor de la <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 inline-block mt-2">
              Innovación Universitaria
            </span>
          </h1>
          <p className="text-lg md:text-2xl text-gray-400 max-w-3xl mb-12 leading-relaxed">
            El ecosistema digital para potenciar la gestión académica. Reserva maquinaria de alta tecnología, controla inventarios y digitaliza tus formatos en un solo entorno de trabajo.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-6">
            <Link href="/login" className="w-full sm:w-auto">
              <Button className="text-lg h-14 px-8 bg-white text-black hover:bg-transparent hover:text-white hover:border hover:border-white shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all font-bold rounded-full w-full">
                Empezar mi Proyecto
              </Button>
            </Link>
            <Link href="#proceso" className="w-full sm:w-auto">
              <Button variant="outline" className="text-lg h-14 px-8 border-white/20 text-white hover:bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center gap-2 w-full">
                <PlayCircle className="w-5 h-5" /> Ver el Proceso
              </Button>
            </Link>
          </div>

          {/* Quick Stats Banner inside Hero */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-12 mt-24 border-y border-white/10 py-8 px-8 w-full max-w-5xl bg-black/20 backdrop-blur-sm rounded-3xl">
            {[
              { val: "2,000+", label: "Estudiantes Atendidos" },
              { val: "5+", label: "Laboratorios Especializados" },
              { val: "500+", label: "Equipos y Sensores" },
              { val: "100%", label: "Proceso Digitalizado" }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-3xl font-black text-white">{stat.val}</span>
                <span className="text-xs text-gray-400 uppercase tracking-widest mt-1 text-center">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* --- ABOUT FAB LAB SECTION --- */}
        <section id="nosotros" className="px-6 py-24 bg-[#0a0f1c] relative border-t border-white/5">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-16 items-center">
            {/* Image Placeholder Alternative (CSS Pattern) */}
            <div className="flex-1 w-full aspect-square md:aspect-[4/3] rounded-3xl bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-white/10 relative overflow-hidden flex items-center justify-center p-8 group">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px]"></div>
              <div className="relative text-center z-10">
                <Rocket className="w-24 h-24 text-blue-400 mx-auto mb-6 opacity-80 group-hover:scale-110 transition-transform duration-500" />
                <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">Espacio de Creación y Desarrollo Integral</div>
              </div>
            </div>

            <div className="flex-1">
              <div className="inline-flex py-1 px-3 rounded-md bg-blue-900/30 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">Nuestra Identidad</div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">¿Qué es exactamente <br />el Fab Lab?</h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-6">
                El <strong>Fabrication Laboratory (Fab Lab)</strong> es el epicentro de la innovación tecnológica dentro de la institución. Un espacio diseñado colaborativamente donde estudiantes, docentes e investigadores convergen para materializar sus ideas.
              </p>
              <p className="text-gray-400 text-lg leading-relaxed mb-8">
                Pasar de un concepto abstracto a un prototipo funcional tangible nunca fue tan fácil.  Proveemos acceso democratizado a herramientas industriales de manufactura digital, instrumentación avanzada y consumibles de última generación.
              </p>

              <ul className="space-y-4">
                {[
                  { title: "Aprendizaje Práctico", desc: "Aplica directamente la teoría en entornos controlados y tecnificados." },
                  { title: "Desarrollo de Prototipos Rápidos", desc: "Materializa diseños 3D y circuitos electrónicos en cuestión de horas." },
                  { title: "Trabajo Colaborativo", desc: "Espacios diseñados para albergar equipos interdisciplinarios." }
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4">
                    <div className="p-2 bg-blue-500/10 rounded-lg shrink-0 mt-1">
                      <Zap className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">{item.title}</h3>
                      <p className="text-gray-400 text-sm mt-1">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* --- CAPABILITIES / SERVICES SECTION --- */}
        <section id="servicios" className="px-6 py-24 relative overflow-hidden">
          {/* Background Element */}
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-900/10 rounded-full blur-[150px] -z-10 pointer-events-none" />

          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex py-1 px-3 rounded-md bg-indigo-900/30 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-4">Tecnología a tu alcance</div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Capacidades del Laboratorio</h2>
              <p className="text-gray-400 text-lg">
                Ponemos a tu disposición seis ejes tecnológicos para apoyar tu formación académica y el desarrollo de tu carrera profesional de ingeniería.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: <Printer />, title: "Impresión 3D Avanzada", desc: "Tecnología de deposición fundida (FDM) y resina (SLA) para piezas de alta precisión y resistencia mecánica.", color: "from-blue-600/20 to-blue-900/20 border-blue-500/30 text-blue-400" },
                { icon: <Cpu />, title: "Sistemas Electrónicos", desc: "Desarrollo de placas de circuito impreso (PCB) multicapa, soldadura SMD y estaciones de re-trabajo avanzadas.", color: "from-purple-600/20 to-purple-900/20 border-purple-500/30 text-purple-400" },
                { icon: <Wrench />, title: "Mecánica y Ensamblaje", desc: "Herramientas de precisión, instrumentación para corte, doblado y acoplamiento de estructuras electromecánicas.", color: "from-teal-600/20 to-teal-900/20 border-teal-500/30 text-teal-400" },
                { icon: <Layers />, title: "Prototipado Láser", desc: "Equipos de corte y grabado por láser CO2 para procesar acrílico, MDF, polímeros y desarrollo de carcasas.", color: "from-orange-600/20 to-orange-900/20 border-orange-500/30 text-orange-400" },
                { icon: <Lightbulb />, title: "Sistemas Embebidos e IoT", desc: "Stock completo de sensores, actuadores, placas Arduino, Raspberry Pi, y ESP32 para domótica y robótica.", color: "from-yellow-600/20 to-yellow-900/20 border-yellow-500/30 text-yellow-500" },
                { icon: <Rocket />, title: "Instrumentación Científica", desc: "Osciloscopios digitales, generadores de funciones, fuentes duales y multímetros de precisión de banco.", color: "from-rose-600/20 to-rose-900/20 border-rose-500/30 text-rose-400" }
              ].map((cap, i) => (
                <div key={i} className="group relative p-8 rounded-3xl bg-[#0d1323] border border-white/5 hover:bg-[#111827] hover:border-white/20 transition-all duration-300">
                  {/* Hover Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${cap.color} opacity-0 group-hover:opacity-10 rounded-3xl transition-opacity duration-300 pointer-events-none`}></div>

                  <div className={`w-14 h-14 rounded-2xl bg-[#020817] border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${cap.color.split(' ').pop()}`}>
                    {React.cloneElement(cap.icon as React.ReactElement<any>, { className: "w-7 h-7" })}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{cap.title}</h3>
                  <p className="text-gray-400 leading-relaxed text-sm">{cap.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- VIDEO TUTORIAL SECTION --- */}
        <section id="proceso" className="px-6 py-24 bg-[#0a0f1c] border-t border-white/5 w-full">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex py-1 px-3 rounded-md bg-green-900/30 text-green-400 text-xs font-bold uppercase tracking-widest mb-4">Experiencia de Usuario</div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">Proceso Digitalizado Cero Papel</h2>
            <p className="text-gray-400 text-lg mb-12 max-w-2xl mx-auto">
              Olvídate de los trámites largos. Aprende en 2 minutos cómo solicitar tu módulo, invitar a tu grupo de prácticas y firmar la Declaración Jurada directamente desde tu celular.
            </p>

            {/* Video Container */}
            <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black border border-white/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] shadow-blue-900/20 group">
              <video
                className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500 blur-[2px] group-hover:blur-none"
                controls
                poster="https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=2070&auto=format&fit=crop"
                preload="none"
                aria-label="Video tutorial del proceso de reserva en Fab Lab"
                title="Cómo reservar módulos en el Fab Lab"
              >
                <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
                Tu navegador no soporta el formato de video.
              </video>

              {/* Decorative play overlay (vanishes when user interacts with standard controls) */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none transition-opacity duration-300 group-hover:opacity-0">
                <div className="w-24 h-24 bg-blue-600/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.6)] group-hover:scale-110 transition-transform duration-300">
                  <PlayCircle className="w-12 h-12 text-white ml-2" />
                </div>
                <span className="mt-6 font-bold tracking-widest uppercase text-white drop-shadow-md">Reproducir Guía</span>
              </div>
            </div>

            <div className="mt-16 bg-blue-900/10 border border-blue-500/20 rounded-3xl p-8 text-left max-w-4xl mx-auto flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[40px] rounded-full"></div>
              <div className="p-4 bg-blue-500/20 border border-blue-500/30 rounded-2xl shrink-0">
                <CheckCircle className="w-8 h-8 text-blue-400" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-white font-bold text-xl mb-2">Requisito Indispensable</h3>
                <p className="text-gray-400 text-base leading-relaxed mb-4">
                  Para que tu reserva se procese con éxito en la ventanilla del Fab Lab, <strong>todos</strong> los integrantes del grupo invitados a tu ticket deben ingresar al sistema con su propia cuenta y registrar su firma digital de conformidad antes de reclamar los equipos.
                </p>
                <Link href="/register" className="inline-flex items-center text-blue-400 font-bold hover:text-blue-300 group">
                  Registrar a mi grupo ahora <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* --- ELABORATE FOOTER --- */}
      <footer className="bg-[#01040a] border-t border-white/10 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

          {/* Column 1: Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg text-sm">
                F
              </div>
              <span className="text-xl font-black tracking-tight text-white">FabLab Manager</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Automatizando y modernizando la forma en que los estudiantes y docentes interactúan con los laboratorios y centros tecnológicos universitarios.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6">Navegación</h4>
            <ul className="space-y-4">
              <li><Link href="#inicio" className="text-gray-500 hover:text-blue-400 text-sm transition-colors">Inicio</Link></li>
              <li><Link href="#nosotros" className="text-gray-500 hover:text-blue-400 text-sm transition-colors">Conócenos</Link></li>
              <li><Link href="#servicios" className="text-gray-500 hover:text-blue-400 text-sm transition-colors">Infraestructura</Link></li>
              <li><Link href="#proceso" className="text-gray-500 hover:text-blue-400 text-sm transition-colors">Reglamento y Procesos</Link></li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="text-white font-bold mb-6">Información de Contacto</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                  <MapPin className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-white mb-1">Ubicación</span>
                  <span className="text-sm text-gray-500 leading-relaxed block">Pabellón Central de Ingeniería, Piso 1.<br />Campus Universitario Principal.</span>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                  <Phone className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-white mb-1">Teléfono Directo</span>
                  <span className="text-sm text-gray-500 leading-relaxed block">(555) 123-4567 Ext: 4050</span>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 bg-white/5 rounded-lg border border-white/5">
                  <Mail className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-white mb-1">Soporte y Consultas</span>
                  <span className="text-sm text-gray-500 leading-relaxed block">laboratorios@universidad.edu.pe</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-600 text-sm text-center md:text-left">
            © {new Date().getFullYear()} Ingeniería e Innovación. Plataforma de Uso Académico.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-gray-600 hover:text-white text-sm transition-colors">Términos de Uso</Link>
            <Link href="#" className="text-gray-600 hover:text-white text-sm transition-colors">Privacidad de Datos</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
