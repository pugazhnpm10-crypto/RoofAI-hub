"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Loader2, AlertTriangle, X } from "lucide-react";
import { isAxiosError } from "axios";

import { jobsApi } from "@/lib/api";
import { jobFormSchema, type JobFormValues } from "@/lib/validation/jobSchema";
import { cn } from "@/lib/utils";
import type { DuplicateJobInfo, JobCreate } from "@/types";

const inputClass =
  "w-full bg-bg-4 border border-border rounded-btn px-3 py-2 text-sm text-text placeholder-text-3 outline-none focus:border-accent transition-colors";
const labelClass = "block text-xs font-medium text-text-2 mb-1.5";
const errorClass = "text-xs text-danger mt-1";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-bg-2 border border-border rounded-xl p-4 sm:p-5 space-y-4">
      <h2 className="text-sm font-semibold text-text">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

export default function NewJobPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [duplicate, setDuplicate] = useState<DuplicateJobInfo | null>(null);
  const [pendingValues, setPendingValues] = useState<JobFormValues | null>(null);

  const { data: salesReps } = useQuery({
    queryKey: ["sales-reps"],
    queryFn: async () => (await jobsApi.salesReps()).data,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      property_type: "RESIDENTIAL",
      roof_type: "SHINGLE",
      priority: "medium",
      job_status: "new",
      difficulty: "standard",
    },
  });

  const buildPayload = (values: JobFormValues, force: boolean): JobCreate => ({
    property_address: values.property_address,
    client_name: values.client_name || undefined,
    notes: values.notes || undefined,
    tags: values.tags || undefined,
    difficulty: values.difficulty,
    customer_email: values.customer_email || undefined,
    customer_phone: values.customer_phone || undefined,
    property_type: values.property_type,
    lot_size_sqft: values.lot_size_sqft === "" || values.lot_size_sqft === undefined ? undefined : values.lot_size_sqft,
    roof_type: values.roof_type,
    roof_age_years: values.roof_age_years === "" || values.roof_age_years === undefined ? undefined : values.roof_age_years,
    stories: values.stories === "" || values.stories === undefined ? undefined : values.stories,
    sales_rep_id: values.sales_rep_id === "" || values.sales_rep_id === undefined ? undefined : values.sales_rep_id,
    priority: values.priority,
    job_status: values.job_status,
    force_create: force,
  });

  const submitJob = async (values: JobFormValues, force: boolean) => {
    setSubmitting(true);
    try {
      const res = await jobsApi.create(buildPayload(values, force));
      const job = res.data;
      toast.success(`Job ${job.job_id} created successfully`);
      router.push(`/jobs/${job.job_id}`);
    } catch (err) {
  if (isAxiosError(err) && err.response?.status === 409) {
    const existing = err.response.data?.existing_job as DuplicateJobInfo | undefined;

    if (existing) {
      setDuplicate(existing);
      setPendingValues(values);
      return;
    }
  }

  let message = "Failed to create job.";

  if (isAxiosError(err)) {
    const detail = err.response?.data?.detail;

    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail)) {
      message = detail.map((e: any) => e.msg).join(", ");
    }
  }

  toast.error(message);
}
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = (values: JobFormValues) => submitJob(values, false);

  const confirmCreateAnyway = () => {
    if (pendingValues) {
      setDuplicate(null);
      submitJob(pendingValues, true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-text">New Job</h1>
        <p className="text-xs text-text-3 mt-1">
          Job ID will be auto-generated. Duplicate addresses will be flagged for confirmation.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Section title="Customer Information">
          <div>
            <label className={labelClass}>Client Name</label>
            <input className={inputClass} {...register("client_name")} placeholder="John Smith" />
            {errors.client_name && <p className={errorClass}>{errors.client_name.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Customer Email</label>
            <input className={inputClass} {...register("customer_email")} placeholder="john@email.com" />
            {errors.customer_email && <p className={errorClass}>{errors.customer_email.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Customer Phone</label>
            <input className={inputClass} {...register("customer_phone")} placeholder="+1 555 123 4567" />
            {errors.customer_phone && <p className={errorClass}>{errors.customer_phone.message}</p>}
          </div>
        </Section>

        <Section title="Property Information">
          <div className="sm:col-span-2">
            <label className={labelClass}>Property Address *</label>
            <input
              className={inputClass}
              {...register("property_address")}
              placeholder="123 Main St, Austin, TX"
            />
            {errors.property_address && <p className={errorClass}>{errors.property_address.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Property Type</label>
            <select className={inputClass} {...register("property_type")}>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Lot Size (sqft)</label>
            <input
              type="number"
              className={inputClass}
              {...register("lot_size_sqft")}
              placeholder="5000"
            />
            {errors.lot_size_sqft && <p className={errorClass}>{errors.lot_size_sqft.message}</p>}
          </div>
        </Section>

        <Section title="Roof Information">
          <div>
            <label className={labelClass}>Roof Type</label>
            <select className={inputClass} {...register("roof_type")}>
              <option value="shingle">Shingle</option>
              <option value="tile">Tile</option>
              <option value="metal">Metal</option>
              <option value="flat">Flat</option>
              <option value="slate">Slate</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Roof Age (years)</label>
            <input
              type="number"
              className={inputClass}
              {...register("roof_age_years")}
              placeholder="10"
            />
            {errors.roof_age_years && <p className={errorClass}>{errors.roof_age_years.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Stories</label>
            <input type="number" className={inputClass} {...register("stories")} placeholder="2" />
            {errors.stories && <p className={errorClass}>{errors.stories.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Difficulty</label>
            <select className={inputClass} {...register("difficulty")}>
              <option value="standard">Standard</option>
              <option value="complex">Complex</option>
              <option value="difficult">Difficult</option>
            </select>
          </div>
        </Section>

        <Section title="Assignment & Workflow">
          <div>
            <label className={labelClass}>Sales Representative</label>
            <select className={inputClass} {...register("sales_rep_id")}>
              <option value="">Unassigned</option>
              {salesReps?.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Priority</label>
            <select className={inputClass} {...register("priority")}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select className={inputClass} {...register("job_status")}>
              <option value="new">New</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Tags</label>
            <input className={inputClass} {...register("tags")} placeholder="urgent, re-roof, insurance" />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Notes</label>
            <textarea className={cn(inputClass, "min-h-[80px] resize-y")} {...register("notes")} />
            {errors.notes && <p className={errorClass}>{errors.notes.message}</p>}
          </div>
        </Section>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary text-sm py-2 px-4"
            disabled={submitting}
          >
            Cancel
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="btn-primary text-sm py-2 px-5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Creating…
              </>
            ) : (
              "Create Job"
            )}
          </motion.button>
        </div>
      </form>

      <AnimatePresence>
        {duplicate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="bg-bg-2 border border-border rounded-xl p-5 sm:p-6 max-w-md w-full space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 text-warning">
                  <AlertTriangle size={18} />
                  <h3 className="text-sm font-semibold text-text">Possible Duplicate Job</h3>
                </div>
                <button
                  onClick={() => setDuplicate(null)}
                  className="text-text-3 hover:text-text transition-colors"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="text-sm text-text-2">
                A job matching this property address already exists:
              </p>

              <div className="bg-bg-4 rounded-btn p-3 text-xs space-y-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-text-3">Job ID</span>
                  <span className="text-text font-medium">{duplicate.job_id}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-text-3">Address</span>
                  <span className="text-text text-right">{duplicate.property_address}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-text-3">Client</span>
                  <span className="text-text">{duplicate.client_name ?? "—"}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-text-3">Created</span>
                  <span className="text-text">
                    {new Date(duplicate.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-1">
                <button
                  onClick={() => setDuplicate(null)}
                  className="btn-secondary text-xs py-1.5 px-3"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmCreateAnyway}
                  className="btn-primary text-xs py-1.5 px-3 disabled:opacity-60"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      Creating…
                    </>
                  ) : (
                    "Create Anyway"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
