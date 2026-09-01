import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, MessageSquare, Star } from 'lucide-react';

interface MindloopModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'feedback' | 'subscribe' | 'writing';
}

export const MindloopModal: React.FC<MindloopModalProps> = ({ isOpen, onClose, type }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [feedbackCategory, setFeedbackCategory] = useState<'Wellness Prediction' | 'UI & Experience' | 'Suggestion' | 'Other'>('Wellness Prediction');
  const [comments, setComments] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      setName('');
      setEmail('');
      setComments('');
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative w-full max-w-lg liquid-glass rounded-3xl p-6 sm:p-8 bg-card border border-border/40 shadow-2xl z-10 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-border/30 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center text-foreground">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] tracking-widest uppercase text-muted-foreground font-semibold block">
                  {type === 'feedback' ? 'COMMUNITY VOICE' : 'MEMBERSHIP'}
                </span>
                <h3 className="text-xl font-medium text-foreground tracking-tight">
                  {type === 'feedback' ? 'Share Your Feedback' : 'Join Mindloop'}
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="liquid-glass rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Rating Stars */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-2 font-medium">
                Overall Experience Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-foreground transition-transform hover:scale-110 focus:outline-none"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'fill-foreground text-foreground'
                          : 'text-border/60'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs text-muted-foreground ml-2 font-mono">
                  {rating === 5 ? 'Exceptional' : rating === 4 ? 'Very Helpful' : rating === 3 ? 'Good' : 'Needs Improvement'}
                </span>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5 font-medium">
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-secondary/50 border border-border/40 rounded-xl px-4 py-2.5 text-foreground text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/60 transition-colors"
              />
            </div>

            {/* Email (Optional) */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5 font-medium">
                Email Address (Optional)
              </label>
              <input
                type="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-secondary/50 border border-border/40 rounded-xl px-4 py-2.5 text-foreground text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/60 transition-colors"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5 font-medium">
                Feedback Focus
              </label>
              <select
                value={feedbackCategory}
                onChange={(e) => setFeedbackCategory(e.target.value as any)}
                className="w-full bg-secondary border border-border/40 rounded-xl px-3.5 py-2.5 text-foreground text-sm focus:outline-none focus:border-foreground/60 transition-colors"
              >
                <option value="Wellness Prediction">Mental Health Prediction Accuracy</option>
                <option value="UI & Experience">Design &amp; Liquid Glass Experience</option>
                <option value="Suggestion">Feature Suggestion</option>
                <option value="Other">General Feedback</option>
              </select>
            </div>

            {/* Text Comments */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5 font-medium">
                Suggestions / Thoughts
              </label>
              <textarea
                required
                rows={3}
                placeholder="Tell us what you loved, or how we can make the mental health tools more supportive..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="w-full bg-secondary/50 border border-border/40 rounded-xl p-3.5 text-foreground text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-foreground/60 transition-colors resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSuccess}
              className="w-full bg-foreground text-background font-semibold text-sm py-3.5 rounded-xl hover:bg-foreground/90 transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer shadow-xl active:scale-[0.99]"
            >
              {isSuccess ? (
                <>
                  <Check className="w-4 h-4 text-background" />
                  <span>Thank you for your feedback!</span>
                </>
              ) : (
                <span>Submit Feedback</span>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MindloopModal;
