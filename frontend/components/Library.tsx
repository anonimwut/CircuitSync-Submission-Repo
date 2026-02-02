import { useState } from "react";

export default function Library({onClose}: {onClose: () => void}) {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [installing, setInstalling] = useState<string | null>(null);
  const [installed, setInstalled] = useState<string[]>([]);

  const runFetch = async (url: string, opts?: RequestInit) => {
    const res = await fetch(url, opts);
    return res.json();
  };

  const handleSearch = async () => {
    setLoading(true);
    const res = await fetch(`http://localhost:3000/api/lib/search?q=${input}`);
    const data = await res.json();
    setResults(data.libraries || []);
    setLoading(false);
  };

  const getInstalled = async () => {
    const data = await runFetch("http://localhost:3000/api/lib/list");
    setInstalled(data.installed || []);
  };

  const doAction = async (name: string, action: "install" | "uninstall") => {
    setInstalling(name);
    // setArduinoOutput(`${action === "install" ? "Installing" : "Removing"}...\n`);

    try {
      const data = await runFetch(`http://localhost:3000/api/lib/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      // setArduinoOutput((prev) => prev + data.output);
      if (data.success) getInstalled();
    } catch {
      // setArduinoOutput((prev) => prev + `Failed to ${action} ${name}\n`);
    }

    setInstalling(null);
  };

  return (
    <div
      className="fixed top-24 left-24 w-96 max-h-96 bg-white shadow-lg p-4 
                 overflow-y-auto rounded-md"
      style={{ resize: "both", overflow: "auto" }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-semibold text-lg">Library Manager</h4>
        <button 
        className="text-sm text-gray-500 hover:text-black"
        onClick={onClose}>
          ✕
        </button>
      </div>

      {/* Search */}
      <div className="flex h-8 space-x-2 mb-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search libraries..."
          className="flex-1 p-2 border rounded"
        />
        <button
          onClick={handleSearch}
          className="h-8 px-3 bg-gray-500 text-white rounded hover:bg-gray-700"
        >
          Search
        </button>
      </div>

      {/* Results */}
      {loading && <div className="text-sm text-gray-600">Searching...</div>}

      {results.length > 0 && (
        <ul className="space-y-3">
          {results.map((lib) => {
            const releaseKeys = lib.releases ? Object.keys(lib.releases).sort() : [];
            const latest = releaseKeys.length
              ? lib.releases[releaseKeys[releaseKeys.length - 1]]
              : null;

            const isInstalled = installed.includes(lib.name);
            const busy = installing === lib.name;

            return (
              <li
                key={lib.name}
                className="p-3 border rounded bg-white shadow flex justify-between"
              >
                <div>
                  <div>
                    {lib.name}{" "}
                    {latest && <span className="text-xs text-gray-500">v{latest.version}</span>}
                  </div>
                  <div className="text-sm text-gray-600">{lib.sentence}</div>
                  <div className="text-gray-500">{lib.maintainer}</div>
                  {latest && (
                    <div className="text-xs text-gray-500">Author: {latest.author}</div>
                  )}
                </div>

                                {isInstalled ? (
                  <button
                    disabled={busy}
                    onClick={() => doAction(lib.name, "uninstall")}
                    className={`px-3 rounded ${
                      busy
                        ? "bg-gray-400 text-white"
                        : "bg-gray-500 text-white hover:bg-green-400"
                    }`}
                  >
                    {busy ? "Removing..." : "Remove"}
                  </button>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() => doAction(lib.name, "install")}
                    className={`px-3 rounded ${
                      busy
                        ? "bg-gray-400 text-white"
                        : "bg-gray-400 text-white hover:bg-green-400"
                    }`}
                  >
                    {busy ? "Installing..." : "Install"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
