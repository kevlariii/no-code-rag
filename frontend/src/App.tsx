import { BookOpen } from 'lucide-react';
import { DocumentsPanel } from './components/Documents';
import { ChatPanel } from './components/Chat';
import { SettingsModal } from './components/Settings';

function App() {
  return (
    <div className="h-screen flex flex-col bg-[#FAFAFA]">
      {/* Top navigation */}
      <header className="flex-shrink-0 h-14 flex items-center justify-between px-6 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-gray-900 rounded-lg">
            <BookOpen size={18} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900">LocalRAG</span>
        </div>

        <SettingsModal />
      </header>

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left panel - Documents */}
        <aside className="w-[420px] flex-shrink-0 overflow-hidden">
          <DocumentsPanel />
        </aside>

        {/* Right panel - Chat */}
        <section className="flex-1 overflow-hidden">
          <ChatPanel />
        </section>
      </main>
    </div>
  );
}

export default App;
