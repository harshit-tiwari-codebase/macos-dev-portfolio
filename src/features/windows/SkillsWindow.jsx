import { useState } from "react";
import MacWindow from "./MacWindow";
import { motion } from "framer-motion";
import {
  Code2,
  Database,
  Wrench,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';

const SKILLS_DATA = {
  Frontend: {
    icon: Code2,
    color: "#3b82f6",
    skills: [
      { name: "React.js", level: 95, years: "2+" },
      { name: "TypeScript", level: 85, years: "1.5+" },
      { name: "Tailwind CSS", level: 95, years: "2+" },
      { name: "Framer Motion", level: 90, years: "1+" },
      { name: "GSAP", level: 85, years: "1+" },
      { name: "Next.js", level: 80, years: "1+" },
      { name: "HTML5/CSS3", level: 98, years: "3+" },
      { name: "JavaScript (ES6+)", level: 92, years: "2+" },
    ],
  },
  Backend: {
    icon: Database,
    color: "#10b981",
    skills: [
      { name: "Node.js", level: 88, years: "2+" },
      { name: "Express.js", level: 90, years: "2+" },
      { name: "MongoDB", level: 85, years: "1.5+" },
      { name: "REST APIs", level: 90, years: "2+" },
      { name: "PostgreSQL", level: 75, years: "1+" },
      { name: "Redis", level: 70, years: "0.5+" },
    ],
  },
  Tools: {
    icon: Wrench,
    color: "#f59e0b",
    skills: [
      { name: "Git & GitHub", level: 92, years: "2+" },
      { name: "VS Code", level: 95, years: "3+" },
      { name: "Vite", level: 90, years: "1+" },
      { name: "npm/yarn", level: 90, years: "2+" },
      { name: "Postman", level: 85, years: "1.5+" },
      { name: "Docker", level: 65, years: "0.5+" },
    ],
  },
  Design: {
    icon: Sparkles,
    color: "#ec4899",
    skills: [
      { name: "Figma", level: 80, years: "1+" },
      { name: "UI/UX Design", level: 85, years: "1.5+" },
      { name: "Responsive Design", level: 95, years: "2+" },
      { name: "Animation", level: 90, years: "1+" },
      { name: "Adobe XD", level: 70, years: "0.5+" },
    ],
  },
  "Currently Learning": {
    icon: TrendingUp,
    color: "#8b5cf6",
    skills: [
      { name: "Three.js", level: 60, years: "Learning" },
      { name: "WebGL", level: 55, years: "Learning" },
      { name: "GraphQL", level: 65, years: "Learning" },
      { name: "AWS", level: 50, years: "Learning" },
      { name: "Kubernetes", level: 45, years: "Learning" },
    ],
  },
};

const SkillBar = ({ skill, color, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="mb-4"
    >
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[13px] font-medium text-white/90">
          {skill.name}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-white/50">{skill.years}</span>
          <span className="text-[12px] font-semibold" style={{ color }}>
            {skill.level}%
          </span>
        </div>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${skill.level}%` }}
          transition={{ delay: delay + 0.2, duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color} 0%, ${color}dd 100%)`,
            boxShadow: `0 0 10px ${color}44`,
          }}
        />
      </div>
    </motion.div>
  );
};

const SkillsWindow = ({
  windowName,
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  const [selectedCategory, setSelectedCategory] = useState("Frontend");

  const currentCategory = SKILLS_DATA[selectedCategory];
  const CategoryIcon = currentCategory.icon;

  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title="Skills & Expertise"
      initialWidth={850}
      initialHeight={600}
      initialX={180}
      initialY={100}
    >
      <div
        className="h-full w-full flex overflow-hidden"
        style={{
          fontFamily: FONT_STACK,
          background: "linear-gradient(180deg, rgba(20,20,24,0.95) 0%, rgba(10,10,14,0.98) 100%)",
        }}
      >
        {/* Category Sidebar */}
        <div
          className="w-[220px] shrink-0 border-r border-white/10 overflow-y-auto p-4"
          style={{ background: "rgba(0,0,0,0.3)" }}
        >
          <h3 className="text-[11px] font-semibold text-white/40 uppercase tracking-wider mb-3">
            Categories
          </h3>
          <div className="space-y-1">
            {Object.entries(SKILLS_DATA).map(([category, data]) => {
              const Icon = data.icon;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                    selectedCategory === category
                      ? "bg-white/12 text-white shadow-lg"
                      : "text-white/70 hover:bg-white/6 hover:text-white"
                  }`}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{
                      color:
                        selectedCategory === category ? data.color : "inherit",
                    }}
                  />
                  <span className="text-[13px] font-medium truncate">
                    {category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Stats Summary */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <h3 className="text-[11px] font-semibold text-white/40 uppercase tracking-wider mb-3">
              Stats
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-[12px]">
                <span className="text-white/60">Total Skills</span>
                <span className="text-white/90 font-semibold">
                  {Object.values(SKILLS_DATA).reduce(
                    (acc, cat) => acc + cat.skills.length,
                    0
                  )}
                </span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span className="text-white/60">Years Coding</span>
                <span className="text-white/90 font-semibold">3+</span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span className="text-white/60">Projects Built</span>
                <span className="text-white/90 font-semibold">25+</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8">
            {/* Header */}
            <motion.div
              key={selectedCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${currentCategory.color} 0%, ${currentCategory.color}cc 100%)`,
                    boxShadow: `0 4px 20px ${currentCategory.color}44`,
                  }}
                >
                  <CategoryIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-[24px] font-bold text-white">
                    {selectedCategory}
                  </h2>
                  <p className="text-[13px] text-white/60">
                    {currentCategory.skills.length} skills in this category
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Skills Grid */}
            <div className="grid grid-cols-1 gap-6">
              {currentCategory.skills.map((skill, index) => (
                <SkillBar
                  key={skill.name}
                  skill={skill}
                  color={currentCategory.color}
                  delay={index * 0.05}
                />
              ))}
            </div>

            {/* Proficiency Legend */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <h4 className="text-[12px] font-semibold text-white/50 uppercase tracking-wider mb-3">
                Proficiency Scale
              </h4>
              <div className="flex flex-wrap gap-4 text-[12px]">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <span className="text-white/70">90-100%: Expert</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500" />
                  <span className="text-white/70">75-89%: Proficient</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <span className="text-white/70">60-74%: Intermediate</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-orange-500" />
                  <span className="text-white/70">Below 60%: Learning</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MacWindow>
  );
};

export default SkillsWindow;
