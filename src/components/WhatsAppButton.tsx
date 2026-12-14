import { motion } from "framer-motion";
import { useSiteConfig } from "../lib/api";
import { WhatsappIcon } from "./ContactIcons";

export default function WhatsAppButton() {
  const { siteConfig } = useSiteConfig();
  return (
    <motion.a
      href={siteConfig.whatsapp.href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 lg:bottom-8 right-4 lg:right-8 z-[100] flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-[#25D366]/50 transition-shadow duration-300"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 200, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <WhatsappIcon size={32} />
    </motion.a>
  );
}
