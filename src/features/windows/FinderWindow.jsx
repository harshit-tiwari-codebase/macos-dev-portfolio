import { useState } from "react";
import MacWindow from "./MacWindow";
import {
  Folder,
  FileText,
  Music,
  File,
  ChevronRight,
  Search,
  Grid3x3,
  List,
  Home,
  Star,
  Clock,
  FolderOpen,
} from "lucide-react";

const FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';

// File system structure
const FILE_SYSTEM = {
  Desktop: {
    type: "folder",
    children: {
      "My Projects": { type: "folder", icon: "projects.svg" },
      "My Journey": { type: "folder", icon: "my-journey.svg" },
      "Resume.pdf": { type: "file", icon: "pdf.svg", size: "245 KB" },
    },
  },
  Documents: {
    type: "folder",
    children: {
      "EY_Techathon_5_Participation.pdf": { type: "file", icon: "pdf.svg", size: "1.2 MB" },
      "Harshit_Tiwari_Professional_Resume.pdf": { type: "file", icon: "pdf.svg", size: "245 KB" },
      "Notes.md": { type: "file", icon: "note.svg", size: "12 KB" },
    },
  },
  Projects: {
    type: "folder",
    children: {
      "macos-dev-portfolio": { type: "folder", icon: "github.svg" },
      "Argus": { type: "folder", icon: "github.svg" },
      "Nexora": { type: "folder", icon: "github.svg" },
      "pixlify-mern": { type: "folder", icon: "github.svg" },
      "VerifAi": { type: "folder", icon: "github.svg" },
      "emotify": { type: "folder", icon: "github.svg" },
      "Refokus-Clone": { type: "folder", icon: "github.svg" },
    },
  },
  Music: {
    type: "folder",
    children: {
      "On My Way - Alan Walker.mp3": { type: "music", size: "8.2 MB" },
      "Lovely - Billie Eilish.mp3": { type: "music", size: "7.8 MB" },
      "Perfect - Ed Sheeran.mp3": { type: "music", size: "9.1 MB" },
      "Die With A Smile.mp3": { type: "music", size: "7.5 MB" },
      "Raat Ki Rani - Seedhe Maut.mp3": { type: "music", size: "6.9 MB" },
    },
  },
};

const SIDEBAR_ITEMS = [
  { id: "favorites", label: "Favorites", icon: Star, divider: true },
  { id: "Desktop", label: "Desktop", icon: Home },
  { id: "Documents", label: "Documents", icon: FileText },
  { id: "Projects", label: "Projects", icon: FolderOpen },
  { id: "Music", label: "Music", icon: Music },
  { id: "recent", label: "Recent", icon: Clock, divider: true },
];

const getFileIcon = (item) => {
  if (item.type === "folder") {
    return <Folder className="h-5 w-5 text-blue-400" />;
  }
  if (item.type === "music") {
    return <Music className="h-5 w-5 text-pink-400" />;
  }
  if (item.icon) {
    return <img src={`/doc-icons/${item.icon}`} alt="" className="h-5 w-5" />;
  }
  return <File className="h-5 w-5 text-white/60" />;
};

const FinderWindow = ({
  windowName,
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  const [currentFolder, setCurrentFolder] = useState("Desktop");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'grid'

  const currentData = FILE_SYSTEM[currentFolder];
  const items = currentData?.children || {};

  const filteredItems = Object.entries(items).filter(([name]) =>
    name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title={currentFolder}
      initialWidth={900}
      initialHeight={580}
      initialX={100}
      initialY={80}
    >
      <div
        className="h-full w-full flex overflow-hidden"
        style={{ fontFamily: FONT_STACK }}
      >
        {/* Sidebar */}
        <div
          className="w-[200px] shrink-0 border-r border-white/10 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10"
          style={{
            background: "rgba(20,20,24,0.6)",
          }}
        >
          <div className="p-2">
            {SIDEBAR_ITEMS.map((item) => (
              <div key={item.id}>
                {item.divider && <div className="h-px bg-white/5 my-2" />}
                <button
                  onClick={() => {
                    if (FILE_SYSTEM[item.id]) {
                      setCurrentFolder(item.id);
                      setSearchQuery("");
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-[13px] transition-colors ${
                    currentFolder === item.id
                      ? "bg-blue-500/20 text-blue-400"
                      : "text-white/70 hover:bg-white/5"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div
            className="h-12 shrink-0 flex items-center justify-between px-4 border-b border-white/10"
            style={{
              background: "rgba(255,255,255,0.03)",
            }}
          >
            {/* View Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode("list")}
                className={`h-7 w-7 flex items-center justify-center rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-white/15 text-white"
                    : "text-white/50 hover:bg-white/8"
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`h-7 w-7 flex items-center justify-center rounded-md transition-colors ${
                  viewMode === "grid"
                    ? "bg-white/15 text-white"
                    : "text-white/50 hover:bg-white/8"
                }`}
                aria-label="Grid view"
              >
                <Grid3x3 className="h-4 w-4" />
              </button>
            </div>

            {/* Search */}
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${currentFolder}`}
                className="w-full h-7 pl-8 pr-3 rounded-md text-[13px] text-white placeholder:text-white/40 bg-white/10 border border-white/10 focus:bg-white/15 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
              />
            </div>
          </div>

          {/* File List/Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-white/40">
                <Folder className="h-16 w-16 mb-3" />
                <p className="text-[14px]">
                  {searchQuery ? "No items found" : "This folder is empty"}
                </p>
              </div>
            ) : viewMode === "list" ? (
              // List View
              <div className="space-y-1">
                {filteredItems.map(([name, item]) => (
                  <button
                    key={name}
                    onClick={() => {
                      if (item.type === "folder" && FILE_SYSTEM[name]) {
                        setCurrentFolder(name);
                        setSearchQuery("");
                      }
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-white/8 transition-colors group"
                  >
                    {getFileIcon(item)}
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-white/90 truncate">
                        {name}
                      </div>
                      {item.size && (
                        <div className="text-[11px] text-white/50">
                          {item.size}
                        </div>
                      )}
                    </div>
                    {item.type === "folder" && (
                      <ChevronRight className="h-4 w-4 text-white/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </button>
                ))}
              </div>
            ) : (
              // Grid View
              <div className="grid grid-cols-5 gap-4">
                {filteredItems.map(([name, item]) => (
                  <button
                    key={name}
                    onClick={() => {
                      if (item.type === "folder" && FILE_SYSTEM[name]) {
                        setCurrentFolder(name);
                        setSearchQuery("");
                      }
                    }}
                    className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-white/8 transition-colors group"
                  >
                    <div className="h-12 w-12 flex items-center justify-center">
                      {item.type === "folder" ? (
                        <Folder className="h-12 w-12 text-blue-400" />
                      ) : item.icon ? (
                        <img
                          src={`/doc-icons/${item.icon}`}
                          alt=""
                          className="h-12 w-12"
                        />
                      ) : (
                        <File className="h-12 w-12 text-white/60" />
                      )}
                    </div>
                    <span className="text-[12px] text-white/90 text-center line-clamp-2 w-full">
                      {name}
                    </span>
                    {item.size && (
                      <span className="text-[10px] text-white/50">
                        {item.size}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status Bar */}
          <div
            className="h-8 shrink-0 flex items-center justify-between px-4 border-t border-white/10 text-[11px] text-white/50"
            style={{
              background: "rgba(255,255,255,0.02)",
            }}
          >
            <span>
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "item" : "items"}
            </span>
            <span>{currentFolder}</span>
          </div>
        </div>
      </div>
    </MacWindow>
  );
};

export default FinderWindow;
