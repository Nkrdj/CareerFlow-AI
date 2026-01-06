import { forwardRef } from 'react';
import { ResumeData } from '../types';
import { cn } from '../lib/utils';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';

interface ResumePreviewProps {
    data: ResumeData;
    className?: string;
}

export const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
    ({ data, className }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    "bg-white shadow-2xl p-12 min-h-[1123px] w-[794px] mx-auto text-slate-800 font-sans", // A4 dimensions approx at 96 DPI
                    className
                )}
                style={{ transformOrigin: 'top center' }}
            >
                {/* Header */}
                <header className="border-b-[3px] border-slate-900 pb-8 mb-8">
                    <h1 className="text-5xl font-extrabold uppercase tracking-tight mb-4 text-slate-900 leading-tight">
                        {data.name || 'Your Name'}
                    </h1>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-600">
                        {(data.email || data.phone || data.linkedin_url) ? (
                            <>
                                {data.email && (
                                    <div className="flex items-center gap-2">
                                        <div className="bg-slate-100 p-1 rounded-full"><Mail className="w-3 h-3 text-slate-700" /></div>
                                        <span>{data.email}</span>
                                    </div>
                                )}
                                {data.phone && (
                                    <div className="flex items-center gap-2">
                                        <div className="bg-slate-100 p-1 rounded-full"><Phone className="w-3 h-3 text-slate-700" /></div>
                                        <span>{data.phone}</span>
                                    </div>
                                )}
                                {data.linkedin_url && (
                                    <div className="flex items-center gap-2">
                                        <div className="bg-slate-100 p-1 rounded-full"><Linkedin className="w-3 h-3 text-slate-700" /></div>
                                        <span>{data.linkedin_url.replace(/^https?:\/\//, '')}</span>
                                    </div>
                                )}
                            </>
                        ) : (
                            <span className="text-slate-400 italic">Contact details will appear here...</span>
                        )}
                    </div>
                </header>

                {/* Summary */}
                <section className="mb-10">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Professional Summary
                    </h2>
                    <p className="text-sm leading-7 text-slate-700 text-justify">
                        {data.professional_summary || 'Your professional summary will appear here. describe your key skills, experiences, and career goals to make a strong impression.'}
                    </p>
                </section>

                {/* Skills */}
                <section className="mb-10">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Skills
                    </h2>
                    {data.skills ? (
                        <div className="flex flex-wrap gap-2">
                            {data.skills.split(/[\n,]+/).map((skill, index) => skill.trim() && (
                                <span key={index} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-md text-sm font-medium border border-slate-200">
                                    {skill.trim()}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400 italic">Add your technical and soft skills to see them here.</p>
                    )}
                </section>

                {/* Experience */}
                <section className="mb-10">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Work Experience
                    </h2>

                    {(data.job_title || data.company) ? (
                        <div className="relative border-l-2 border-slate-100 pl-6 ml-1">
                            <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 bg-slate-300 rounded-full ring-4 ring-white"></div>
                            <div className="flex justify-between items-baseline mb-1">
                                <h3 className="font-bold text-lg text-slate-900">
                                    {data.job_title || 'Job Title'}
                                </h3>
                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                    {data.work_dates || 'Dates'}
                                </span>
                            </div>
                            <div className="text-sm font-bold text-blue-700 mb-3">
                                {data.company || 'Company Name'}
                            </div>
                            <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
                                {data.work_description || 'Describe your responsibilities and achievements here...'}
                            </p>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400 italic pl-2">Add your work experience to see it here.</p>
                    )}
                </section>

                {/* Education */}
                <section className="mb-10">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Education
                    </h2>

                    {(data.degree || data.school) ? (
                        <div className="relative border-l-2 border-slate-100 pl-6 ml-1">
                            <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 bg-slate-300 rounded-full ring-4 ring-white"></div>
                            <div className="flex justify-between items-baseline mb-1">
                                <h3 className="font-bold text-lg text-slate-900">
                                    {data.school || 'University Name'}
                                </h3>
                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                    {data.graduation_date || 'Year'}
                                </span>
                            </div>
                            <div className="text-sm text-slate-700 font-medium">
                                {data.degree || 'Degree'}
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400 italic pl-2">Add your education details to see them here.</p>
                    )}
                </section>

                {/* Projects */}
                <section className="mb-10">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Projects
                    </h2>

                    {data.projects ? (
                        <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed border-l-2 border-slate-100 pl-6 ml-1 relative">
                            <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 bg-slate-300 rounded-full ring-4 ring-white"></div>
                            {data.projects}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400 italic pl-2">Add your key projects to highlight your practical experience.</p>
                    )}
                </section>

                {/* Certifications */}
                <section className="mb-10">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Certifications & Awards
                    </h2>

                    {data.certifications ? (
                        <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                            <ul className="list-disc list-inside space-y-2 text-sm text-slate-700">
                                {data.certifications.split('\n').map((cert, index) => cert.trim() && (
                                    <li key={index} className="marker:text-blue-500">{cert.trim().replace(/^[-•]\s*/, '')}</li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400 italic pl-2">List your certifications and awards here.</p>
                    )}
                </section>

                <div className="mt-auto pt-8 border-t border-slate-100 text-center text-xs text-slate-400">
                    Generated by ResumAI
                </div>
            </div>
        );
    }
);

ResumePreview.displayName = 'ResumePreview';
