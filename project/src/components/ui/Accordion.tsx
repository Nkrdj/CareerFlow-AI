import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface AccordionItemProps {
    title: string;
    isOpen: boolean;
    onToggle: () => void;
    children: React.ReactNode;
    icon?: React.ElementType;
}

const AccordionItem = ({ title, isOpen, onToggle, children, icon: Icon }: AccordionItemProps) => {
    return (
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white mb-4 shadow-sm hover:border-blue-300 transition-colors">
            <button
                type="button"
                onClick={onToggle}
                className={cn(
                    "w-full flex items-center justify-between px-6 py-4 text-left transition-colors",
                    isOpen ? "bg-slate-50" : "bg-white hover:bg-slate-50"
                )}
            >
                <div className="flex items-center gap-3">
                    {Icon && (
                        <div className={cn(
                            "p-2 rounded-lg transition-colors",
                            isOpen ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-500"
                        )}>
                            <Icon className="w-5 h-5" />
                        </div>
                    )}
                    <span className={cn(
                        "font-semibold text-lg",
                        isOpen ? "text-slate-900" : "text-slate-700"
                    )}>
                        {title}
                    </span>
                </div>
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <ChevronDown className={cn(
                        "w-5 h-5 transition-colors",
                        isOpen ? "text-blue-600" : "text-slate-400"
                    )} />
                </motion.div>
            </button>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                        <div className="border-t border-slate-100 p-6">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export { AccordionItem }
