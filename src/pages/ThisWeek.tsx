import { motion } from 'framer-motion';
import AnimatedBackground from '@/components/AnimatedBackground';

export default function ThisWeek() {
  return (
    <div className="min-h-screen pt-24 pb-12">
      <AnimatedBackground />

      <div className="container mx-auto px-4 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center min-h-[60vh]"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gradient">This Week</span>
          </h1>
          <p className="text-xl text-muted-foreground">To be updated shortly</p>
        </motion.div>
      </div>
    </div>
  );
}
