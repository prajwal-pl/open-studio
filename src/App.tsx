import { RecordingControls } from "./components/RecordingControls";
import { SourceSelector } from "./components/SourceSelector";
import { PreviewWindow } from "./components/PreviewWindow";
import { SettingsPanel } from "./components/SettingsPanel";
import { RecordingsList } from "./components/RecordingsList";
import "./App.css";

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Open Studio
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Beautiful screen recording with smooth motion effects
          </p>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Controls and Source Selection */}
          <div className="lg:col-span-1 space-y-6">
            <RecordingControls />
            <SourceSelector />
            <SettingsPanel />
          </div>

          {/* Right Column: Preview and Recordings */}
          <div className="lg:col-span-2 space-y-6">
            <PreviewWindow />
            <RecordingsList />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
