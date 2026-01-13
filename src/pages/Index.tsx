import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, Trophy, DollarSign, ChevronDown, Quote, Crown, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AnimatedBackground from '@/components/AnimatedBackground';
import leaguePic from '@/assets/pic.jpg';

const features = [
  { icon: Calendar, title: 'This Week', description: 'Live scores, matchups, and standings', path: '/this-week' },
  { icon: Trophy, title: 'Power Rankings', description: "Who's hot and who's not", path: '/rankings' },
  { icon: DollarSign, title: 'El Libro', description: 'Odds, futures, and betting lines', path: '/book' },
  { icon: Crown, title: 'Leyj of the Week', description: 'Most like MRob', path: '/leyj' },
  { icon: Users, title: 'Standings', description: 'Group standings and records', path: '/standings' },
];

export default function Index() {
  return (
    <div className="min-h-screen">
      <AnimatedBackground isLanding />
      
      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center relative px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-center">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ delay: 0.2 }} 
            className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-tighter"
          >
            <span className="text-gradient">DPL 2026</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.5 }} 
            className="mt-4 text-2xl md:text-3xl text-muted-foreground font-light"
          >
            Northwestern ZBT
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-2 text-lg md:text-xl text-muted-foreground/70"
          >
            Game of Runs.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8"
          >
            <img
              src={leaguePic}
              alt="DPL 2026"
              className="rounded-2xl shadow-2xl max-w-md md:max-w-lg lg:max-w-xl w-full mx-auto border-2 border-primary/20"
            />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }} className="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
            <Button asChild size="lg" className="gradient-primary text-lg px-8"><Link to="/this-week">View Matchups</Link></Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8"><Link to="/rankings">Power Rankings</Link></Button>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, y: [0, 10, 0] }} transition={{ opacity: { delay: 1.2 }, y: { delay: 1.2, duration: 2, repeat: Infinity } }} className="absolute bottom-10"><ChevronDown className="w-8 h-8 text-muted-foreground" /></motion.div>
      </section>

      {/* Quote Section */}
      <section className="py-24 px-4 relative">
        <div className="container mx-auto max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="glass rounded-2xl p-8 md:p-12 relative">
              <Quote className="absolute top-6 left-6 w-8 h-8 text-primary/30" />
              <Quote className="absolute bottom-6 right-6 w-8 h-8 text-primary/30 rotate-180" />
              <p className="text-xl md:text-2xl italic text-foreground/90 leading-relaxed">"God created the Elena Delle Donne gyatt. I just noticed it"</p>
              <p className="mt-6 text-muted-foreground font-medium">— Papa</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Navigation Cards Section */}
      <section className="py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Explore the League</h2>
            <p className="text-muted-foreground">I hate the phone</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div key={feature.path} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}>
                <Link to={feature.path}>
                  <motion.div whileHover={{ y: -8, scale: 1.02 }} whileTap={{ scale: 0.98 }} className="glass rounded-2xl p-8 h-full group cursor-pointer transition-all duration-300 hover:glow-primary">
                    <div className="w-14 h-14 rounded-xl bg-primary/20 border-2 border-primary/50 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/30 transition-all">
                      <feature.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border/50">
        <div className="container mx-auto max-w-6xl flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-gradient">DPL</span>
            <span className="text-muted-foreground">2026 Season</span>
          </div>
          <p className="text-sm text-muted-foreground">Evanston, IL</p>
          <p className="text-sm text-muted-foreground">© 2026 DPL. Northwestern ZBT. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
