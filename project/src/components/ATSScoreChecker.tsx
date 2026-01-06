import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { calculateATSScore } from '../lib/atsAnalyzer';
import { CheckCircle, AlertCircle, Zap, FileText } from 'lucide-react';
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import { Card } from './ui/Card';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

interface ATSScoreCheckerProps {
  userId: string;
}

export default function ATSScoreChecker({ userId }: ATSScoreCheckerProps) {
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [missingKeywords, setMissingKeywords] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleCheckScore = async () => {
    if (!jobDescription.trim()) {
      setError('Please paste a job description');
      return;
    }

    setLoading(true);
    setError(null);
    setScore(null);
    setMissingKeywords([]);

    try {
      const { data, error: fetchError } = await supabase
        .from('resumes')
        .select('job_title, company, work_description, degree, school, professional_summary')
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data) {
        setError('No resume data found. Please create a resume first.');
        setLoading(false);
        return;
      }

      const resumeText = [
        data.job_title || '',
        data.company || '',
        data.work_description || '',
        data.degree || '',
        data.school || '',
        data.professional_summary || '',
      ]
        .filter((text) => text)
        .join(' ');

      if (!resumeText.trim()) {
        setError('Your resume is empty. Please fill in your resume details first.');
        setLoading(false);
        return;
      }

      const { score: calculatedScore, missingKeywords: missing } = calculateATSScore(
        resumeText,
        jobDescription
      );

      setScore(calculatedScore);
      setMissingKeywords(missing);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-blue-50 border-blue-200';
    if (score >= 40) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">ATS Score Checker</h2>
              <p className="text-slate-500 text-sm">Compare your resume against a job description</p>
            </div>
          </div>

          <div className="space-y-4">
            <Textarea
              label="Job Description"
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={12}
              placeholder="Paste the job description here (e.g. from LinkedIn, Indeed)..."
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              onClick={handleCheckScore}
              isLoading={loading}
              className="w-full"
              size="lg"
            >
              Analyze Resume
            </Button>
          </div>
        </Card>
      </motion.div>

      <div className="space-y-6">
        {score !== null ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className={cn("rounded-2xl border-2 p-8 mb-6", getScoreBgColor(score))}>
              <div className="flex flex-col items-center text-center">
                <div className={cn("text-7xl font-bold mb-4", getScoreColor(score))}>
                  {score}%
                </div>
                <h3 className="text-2xl font-semibold text-slate-800">Match Score</h3>
                <p className="text-slate-600 mt-2 max-w-sm">
                  {score >= 80 && "Great! Your resume aligns well with the job description."}
                  {score >= 60 && score < 80 && "Good match! Consider adding more relevant keywords."}
                  {score >= 40 && score < 60 && "Fair match. You could strengthen your resume with relevant skills."}
                  {score < 40 && "Low match. Review the missing keywords and consider updating your resume."}
                </p>
              </div>
            </div>

            {missingKeywords.length > 0 ? (
              <Card>
                <h4 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  Missing Keywords
                </h4>
                <div className="flex flex-wrap gap-2">
                  {missingKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-full text-sm font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-slate-500 mt-4 bg-slate-50 p-4 rounded-xl">
                  Tip: Incorporate these exact keywords into your resume's skills or experience section to increase your chances of passing the ATS.
                </p>
              </Card>
            ) : (
              <Card className="bg-green-50 border-green-200">
                <div className="flex items-center gap-3 text-green-700">
                  <CheckCircle className="w-6 h-6 flex-shrink-0" />
                  <span className="font-medium">Perfect match! All extracted keywords are present in your resume.</span>
                </div>
              </Card>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="h-full flex flex-col items-center justify-center text-slate-400 p-12 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50"
          >
            <FileText className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">Ready to analyze</p>
            <p className="text-sm">Paste a job description on the left to start.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
