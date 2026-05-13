import Editor from "@monaco-editor/react";

export default function SQLEditor({ value, onChange, onExecute }) {
  return (
    <div className="border border-neon-blue rounded-lg overflow-hidden shadow-neon">
      <Editor
        height="300px"
        language="sql"
        theme="vs-dark"
        value={value}
        onChange={onChange}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          automaticLayout: true,
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
        }}
      />
      <div className="bg-black/50 p-2 flex justify-end">
        <button onClick={onExecute} className="neon-button">
          ▶ Run Query
        </button>
      </div>
    </div>
  );
}
