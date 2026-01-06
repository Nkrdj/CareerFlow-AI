import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Briefcase, MapPin, Building2, ExternalLink, Loader2, RefreshCw, Search } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { cn } from '../lib/utils';
import { motion } from 'framer-motion';

interface JobMatchesProps {
  userId: string;
}

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  description?: string;
  type?: string;
}

export default function JobMatches({ userId }: JobMatchesProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [userId]);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const { data, error: fetchError } = await supabase
        .from('resumes')
        .select('job_title, professional_summary, work_description, degree')
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data || !data.job_title) {
        setError('No job title found in your resume. Please add your job title to get matched jobs.');
        setLoading(false);
        return;
      }

      const keywords = [data.professional_summary, data.work_description, data.degree]
        .filter((text) => text)
        .join(' ')
        .split(/\s+/)
        .filter((word) => word.length > 3)
        .slice(0, 5)
        .join(' ');

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/search-jobs`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobTitle: data.job_title,
          keywords: keywords || 'professional',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch jobs');
      }

      const result = await response.json();
      setJobs(result.jobs || []);

      if (!result.jobs || result.jobs.length === 0) {
        setError('No jobs found. Try updating your resume with more details.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while fetching jobs');
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Job Matches</h2>
              <p className="text-slate-500 text-sm">Opportunities curated for your profile</p>
            </div>
          </div>
          <Button
            onClick={fetchJobs}
            isLoading={loading}
            variant="outline"
            className="flex-shrink-0"
          >
            <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
            Refresh Jobs
          </Button>
        </div>
      </Card>

      {loading && !searched && (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )}

      {error && (
        <Card className="bg-red-50 border-red-200">
          <div className="text-red-700">
            <p className="font-medium mb-1">Unable to load jobs</p>
            <p className="text-sm">{error}</p>
          </div>
        </Card>
      )}

      {!loading && jobs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full"
              >
                <div className="h-full bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg hover:border-blue-300 transition-all duration-200 group flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                      <Building2 className="w-6 h-6 text-slate-400 group-hover:text-blue-500" />
                    </div>
                    {job.type && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {job.type}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition mb-1 line-clamp-1">
                    {job.title}
                  </h3>

                  <div className="flex items-center text-sm text-slate-500 mb-4 line-clamp-1">
                    <span className="font-medium mr-2">{job.company}</span>
                    <span>•</span>
                    <span className="ml-2 flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {job.location || 'Remote'}
                    </span>
                  </div>

                  {job.description && (
                    <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1">
                      {job.description}
                    </p>
                  )}

                  <div className="flex items-center text-blue-600 text-sm font-medium mt-auto group-hover:translate-x-1 transition-transform">
                    View Position
                    <ExternalLink className="w-4 h-4 ml-1" />
                  </div>
                </div>
              </a>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && searched && jobs.length === 0 && !error && (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2">
          <Search className="w-12 h-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-1">No jobs found</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-6">
            We couldn't find any jobs matching your profile. try updating your job title or skills.
          </p>
          <Button onClick={fetchJobs} variant="outline">
            Try Again
          </Button>
        </Card>
      )}
    </div>
  );
}
