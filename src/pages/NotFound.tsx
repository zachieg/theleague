import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedBackground from "@/components/AnimatedBackground";

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <AnimatedBackground />
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
      <motion.h1 initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="text-8xl md:text-9xl font-bold text-gradient mb-4">404</motion.h1>
      <p className="text-xl md:text-2xl text-muted-foreground mb-8">This page went out of bounds</p>
      <Button asChild size="lg" className="gradient-primary"><Link to="/"><Home className="w-5 h-5 mr-2" />Back to Home</Link></Button>
    </motion.div>
  </div>
);

export default NotFound;
