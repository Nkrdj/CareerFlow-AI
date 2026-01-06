import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { Save, CheckCircle, Download, Monitor, Edit3, User, Book, Briefcase, GraduationCap, ChevronRight } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ResumeData } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Card } from './ui/Card';
import { ResumePreview } from './ResumePreview';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { AccordionItem } from './ui/Accordion';

interface ResumeFormProps {
  userId: string;
}

export default function ResumeForm({ userId }: ResumeFormProps) {
  const [resumeData, setResumeData] = useState<ResumeData>({
    name: '',
    phone: '',
    email: '',
    linkedin_url: '',
    professional_summary: '',
    job_title: '',
    company: '',
    work_dates: '',
    work_description: '',
    degree: '',
    school: '',
    graduation_date: '',
    skills: '',
    projects: '',
    certifications: '',
  });

  const [resumeId, setResumeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  // Accordion state
  const [openSection, setOpenSection] = useState<string | null>('contact');

  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadResume();
  }, [userId]);

  const loadResume = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setResumeId(data.id);
        setResumeData({
          name: data.name || '',
          phone: data.phone || '',
          email: data.email || '',
          linkedin_url: data.linkedin_url || '',
          professional_summary: data.professional_summary || '',
          job_title: data.job_title || '',
          company: data.company || '',
          work_dates: data.work_dates || '',
          work_description: data.work_description || '',
          degree: data.degree || '',
          school: data.school || '',
          graduation_date: data.graduation_date || '',
          skills: data.skills || '',
          projects: data.projects || '',
          certifications: data.certifications || '',
        });
      }
    } catch (error) {
      console.error('Error loading resume:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setResumeData({
      ...resumeData,
      [e.target.name]: e.target.value,
    });
    setSaved(false);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      if (resumeId) {
        const { error } = await supabase
          .from('resumes')
          .update({
            ...resumeData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', resumeId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('resumes')
          .insert([
            {
              user_id: userId,
              ...resumeData,
            },
          ])
          .select()
          .single();

        if (error) throw error;
        if (data) setResumeId(data.id);
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving resume:', error);
      alert('Error saving resume. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    if (!previewRef.current) return;
    setDownloading(true);

    try {
      await handleSave();

      const element = previewRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${resumeData.name.replace(/\s+/g, '_')}_Resume.pdf`);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to generate PDF');
    } finally {
      setDownloading(false);
    }
  };

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 h-screen">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
          <div className="text-slate-400 font-medium">Loading your profile...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-120px)]">
      {/* Mobile Tab Toggle */}
      <div className="lg:hidden flex mb-4 bg-slate-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('edit')}
          className={cn(
            "flex-1 py-2 text-sm font-medium rounded-md transition-all",
            activeTab === 'edit' ? "bg-white shadow-sm text-blue-600" : "text-slate-500"
          )}
        >
          <div className="flex items-center justify-center gap-2">
            <Edit3 className="w-4 h-4" />
            Editor
          </div>
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={cn(
            "flex-1 py-2 text-sm font-medium rounded-md transition-all",
            activeTab === 'preview' ? "bg-white shadow-sm text-blue-600" : "text-slate-500"
          )}
        >
          <div className="flex items-center justify-center gap-2">
            <Monitor className="w-4 h-4" />
            Preview
          </div>
        </button>
      </div>

      {/* Form Section */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={cn(
          "h-full overflow-y-auto pr-2 custom-scrollbar pb-20",
          activeTab === 'preview' ? 'hidden lg:block' : 'block'
        )}
      >
        <div className="mb-6 flex items-center justify-between sticky top-0 bg-slate-50 z-20 py-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Resume Editor</h2>
            <p className="text-slate-500 text-sm">Fill in your details to auto-generate your resume</p>
          </div>

          <Button
            variant={saved ? "secondary" : "primary"}
            size="sm"
            onClick={() => handleSave()}
            isLoading={saving}
            disabled={downloading}
            className={cn("shadow-lg", saved && "text-green-600 bg-green-50 border-green-200")}
          >
            {saved ? <CheckCircle className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {saved ? 'Saved' : 'Save Changes'}
          </Button>
        </div>

        <form className="space-y-4">
          <AccordionItem
            title="Contact Information"
            icon={User}
            isOpen={openSection === 'contact'}
            onToggle={() => toggleSection('contact')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                name="name"
                value={resumeData.name}
                onChange={handleChange}
                placeholder="e.g. John Doe"
              />
              <Input
                label="Phone"
                name="phone"
                value={resumeData.phone}
                onChange={handleChange}
                placeholder="e.g. (555) 123-4567"
              />
              <Input
                label="Email"
                name="email"
                value={resumeData.email}
                onChange={handleChange}
                placeholder="e.g. john@example.com"
              />
              <Input
                label="LinkedIn URL"
                name="linkedin_url"
                value={resumeData.linkedin_url}
                onChange={handleChange}
                placeholder="e.g. linkedin.com/in/johndoe"
              />
            </div>
          </AccordionItem>

          <AccordionItem
            title="Professional Summary"
            icon={Book}
            isOpen={openSection === 'summary'}
            onToggle={() => toggleSection('summary')}
          >
            <Textarea
              label="Summary"
              name="professional_summary"
              value={resumeData.professional_summary}
              onChange={handleChange}
              placeholder="A brief overview of your professional background, key skills, and career objectives..."
              rows={6}
              className="leading-relaxed"
            />
          </AccordionItem>

          <AccordionItem
            title="Skills"
            icon={Monitor}
            isOpen={openSection === 'skills'}
            onToggle={() => toggleSection('skills')}
          >
            <Textarea
              label="Technical & Soft Skills"
              name="skills"
              value={resumeData.skills || ''}
              onChange={handleChange}
              placeholder="• JavaScript, React, Node.js&#10;• Leadership, Communication&#10;• Docker, AWS"
              rows={4}
            />
          </AccordionItem>

          <AccordionItem
            title="Work Experience"
            icon={Briefcase}
            isOpen={openSection === 'experience'}
            onToggle={() => toggleSection('experience')}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Job Title"
                  name="job_title"
                  value={resumeData.job_title}
                  onChange={handleChange}
                  placeholder="e.g. Senior Frontend Developer"
                />
                <Input
                  label="Company"
                  name="company"
                  value={resumeData.company}
                  onChange={handleChange}
                  placeholder="e.g. Tech Solutions Inc."
                />
              </div>
              <Input
                label="Employment Dates"
                name="work_dates"
                value={resumeData.work_dates}
                onChange={handleChange}
                placeholder="e.g. Jan 2020 - Present"
              />
              <Textarea
                label="Job Description"
                name="work_description"
                value={resumeData.work_description}
                onChange={handleChange}
                placeholder="• Led a team of 5 developers...&#10;• Improved site performance by 40%...&#10;• Implemented new CI/CD pipeline..."
                rows={6}
              />
            </div>
          </AccordionItem>

          <AccordionItem
            title="Education"
            icon={GraduationCap}
            isOpen={openSection === 'education'}
            onToggle={() => toggleSection('education')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="School / University"
                name="school"
                value={resumeData.school}
                onChange={handleChange}
                placeholder="e.g. Stanford University"
              />
              <Input
                label="Degree / Major"
                name="degree"
                value={resumeData.degree}
                onChange={handleChange}
                placeholder="e.g. BSc Computer Science"
              />
              <Input
                label="Graduation Year"
                name="graduation_date"
                value={resumeData.graduation_date}
                onChange={handleChange}
                placeholder="e.g. 2019"
              />
            </div>
          </AccordionItem>

          <AccordionItem
            title="Projects"
            icon={Monitor}
            isOpen={openSection === 'projects'}
            onToggle={() => toggleSection('projects')}
          >
            <Textarea
              label="Key Projects"
              name="projects"
              value={resumeData.projects || ''}
              onChange={handleChange}
              placeholder="• E-commerce Platform: Built a full-stack app using MERN stack...&#10;• AI Chatbot: Developed a chatbot using Python and OpenAI API..."
              rows={6}
            />
          </AccordionItem>

          <AccordionItem
            title="Certifications & Awards"
            icon={CheckCircle}
            isOpen={openSection === 'certifications'}
            onToggle={() => toggleSection('certifications')}
          >
            <Textarea
              label="Certifications"
              name="certifications"
              value={resumeData.certifications || ''}
              onChange={handleChange}
              placeholder="• AWS Certified Solutions Architect&#10;• Google UX Design Certificate"
              rows={4}
            />
          </AccordionItem>

          <div className="h-20"></div> {/* Spacer */}
        </form>
      </motion.div>

      {/* Preview Section */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className={cn(
          "h-full bg-slate-200/50 rounded-3xl border border-slate-200/60 overflow-hidden flex flex-col shadow-inner",
          activeTab === 'edit' ? 'hidden lg:flex' : 'flex'
        )}
      >
        <div className="px-6 py-4 border-b border-slate-200 bg-white/80 backdrop-blur-md flex justify-between items-center sticky top-0 z-10 supports-[backdrop-filter]:bg-white/50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-slate-100 rounded-lg">
              <Monitor className="w-4 h-4 text-slate-600" />
            </div>
            <h2 className="font-semibold text-slate-700">Live Preview</h2>
          </div>
          <Button
            onClick={handleDownload}
            isLoading={downloading}
            className="bg-slate-900 text-white hover:bg-slate-800 shadow-md hover:shadow-xl transition-all"
            size="sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar bg-slate-100/50 flex justify-center items-start">
          <div className="origin-top scale-[0.5] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.55] xl:scale-[0.65]2xl:scale-[0.85] transition-transform duration-500 ease-out shadow-2xl rounded-sm">
            <ResumePreview ref={previewRef} data={resumeData} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
