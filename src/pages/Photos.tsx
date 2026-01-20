import { motion } from 'framer-motion';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Camera, Upload, ExternalLink, Images, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Photos() {
  const dropboxFolderUrl = "https://www.dropbox.com/scl/fo/wagb0rhytwc3qkqnvf2jz/AJYLEiLwn3U9wTQxfOBf_9M?rlkey=1sk75alpylgniccu4s9wcuu88&st=by9d1zfg&dl=0";

  return (
    <div className="min-h-screen pt-24 pb-12">
      <AnimatedBackground />
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <Camera className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="text-gradient">League Photos</span>
          </h1>
          <p className="text-muted-foreground">Memories from the season</p>
        </motion.div>

        {/* Main CTA Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="glass rounded-2xl p-8 md:p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary/20 flex items-center justify-center">
              <Images className="w-10 h-10 text-primary" />
            </div>

            <h2 className="text-2xl md:text-3xl font-bold mb-3">DPL 2026 Photo Gallery</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              League content can be stored in our shared Dropbox folder. Go to work, @wills_digitalcamera.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => window.open(dropboxFolderUrl, '_blank')}
                className="gap-2 gradient-primary"
              >
                <FolderOpen className="w-5 h-5" />
                View Photos
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => window.open(dropboxFolderUrl, '_blank')}
                className="gap-2"
              >
                <Upload className="w-5 h-5" />
                Upload Photos
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 gap-4 mt-8"
        >
          <div className="glass rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Camera className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Share Your Photos</h3>
                <p className="text-sm text-muted-foreground">
                  Got pics from a game night? Throw ts here.
                </p>
              </div>
            </div>
          </div>

          <div className="glass rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <ExternalLink className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Easy Access</h3>
                <p className="text-sm text-muted-foreground">
                  No account needed to view. Sign in to Dropbox to upload your own photos.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
