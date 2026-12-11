"use client";

import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAdd, faTrash, faSave, faXmark } from "@fortawesome/free-solid-svg-icons";
import { faEdit } from "@fortawesome/free-regular-svg-icons";
import HeaderContent from "@/admin/shared/components/HeaderContent";
import testimonialService, { type Testimonial } from "~/services/testimonial";

type TestimonialDraft = {
    authorName: string;
    authorRole: string;
    body: string;
};

const emptyDraft: TestimonialDraft = { authorName: "", authorRole: "", body: "" };

export default function TestimonialsPage() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [loadError, setLoadError] = useState<Error | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [draft, setDraft] = useState<TestimonialDraft>(emptyDraft);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const service = useMemo(() => testimonialService(), []);

    useEffect(() => {
        service.getAllTestimonials()
            .then(setTestimonials)
            .catch((err) => setLoadError(err instanceof Error ? err : new Error("Unknown error")))
            .finally(() => setIsLoading(false));
    }, [service]);

    const publishedCount = useMemo(
        () => testimonials.filter((testimonial) => testimonial.published).length,
        [testimonials]
    );
    const draftCount = testimonials.length - publishedCount;

    const openCreateForm = () => {
        setEditingId(null);
        setDraft(emptyDraft);
        setFormError(null);
        setIsFormOpen(true);
    };

    const openEditForm = (testimonial: Testimonial) => {
        setEditingId(testimonial.id);
        setDraft({
            authorName: testimonial.author_name,
            authorRole: testimonial.author_role ?? "",
            body: testimonial.body,
        });
        setFormError(null);
        setIsFormOpen(true);
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingId(null);
        setDraft(emptyDraft);
        setFormError(null);
    };

    const handleSave = async () => {
        if (!draft.authorName.trim() || !draft.body.trim()) {
            setFormError("Author name and testimonial text are required.");
            return;
        }

        const payload = {
            author_name: draft.authorName.trim(),
            author_role: draft.authorRole.trim() || null,
            body: draft.body.trim(),
        };

        setIsSaving(true);
        setActionError(null);
        try {
            if (editingId === null) {
                const created = await service.createTestimonial(payload);
                setTestimonials([created, ...testimonials]);
            } else {
                const updated = await service.updateTestimonial(editingId, payload);
                setTestimonials(
                    testimonials.map((testimonial) =>
                        testimonial.id === updated.id ? updated : testimonial
                    )
                );
            }
            closeForm();
        } catch {
            setFormError("Could not save the testimonial. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    // Publicar/despublicar: mismo patrón de projects/posts, solo cambia `published`.
    const handleTogglePublished = async (testimonial: Testimonial) => {
        setActionError(null);
        try {
            const updated = await service.updateTestimonial(testimonial.id, {
                published: !testimonial.published,
            });
            setTestimonials(
                testimonials.map((item) => (item.id === updated.id ? updated : item))
            );
        } catch {
            setActionError("Could not update the publication status.");
        }
    };

    const handleDelete = async (testimonial: Testimonial) => {
        if (!confirm("Delete this testimonial?")) return;
        setActionError(null);
        try {
            await service.deleteTestimonial(testimonial.id);
            setTestimonials(testimonials.filter((item) => item.id !== testimonial.id));
        } catch {
            setActionError("Could not delete the testimonial.");
        }
    };

    return (
        <section>
            <HeaderContent>
                <h2 className="font-display font-bold text-2xl text-white tracking-tight">
                    TESTIMONIALS
                </h2>
                <button
                    type="button"
                    title="New Testimonial"
                    onClick={openCreateForm}
                    className="flex items-center gap-2 border-2 text-white border-cyan-500 hover:bg-cyan-400 px-5 py-2 rounded-lg font-mono font-bold text-sm tracking-wide transition-all hover:shadow-neon transform active:scale-95 hover:cursor-pointer"
                >
                    <FontAwesomeIcon icon={faAdd} className="text-lg font-bold" />
                    <span>NEW TESTIMONIAL</span>
                </button>
            </HeaderContent>

            <div className="flex-1 overflow-y-auto p-8 relative">
                <div className="flex items-center gap-4 mb-6 font-mono text-xs tracking-wider">
                    <span className="text-success">{publishedCount} PUBLISHED</span>
                    <span className="text-text-muted">|</span>
                    <span className="text-amber-400">{draftCount} DRAFT</span>
                </div>

                {actionError && (
                    <p className="text-error font-mono text-sm mb-4">{actionError}</p>
                )}

                {isFormOpen && (
                    <div className="bg-white/5 border border-border-glass rounded-xl p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-display font-bold text-white">
                                {editingId === null ? "NEW TESTIMONIAL" : "EDIT TESTIMONIAL"}
                            </h3>
                            <button
                                type="button"
                                title="Close Form"
                                onClick={closeForm}
                                className="w-9 h-9 rounded-lg bg-void/80 border border-border-glass text-text-muted flex items-center justify-center hover:text-white transition-all hover:cursor-pointer"
                            >
                                <FontAwesomeIcon icon={faXmark} className="text-sm" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <label className="flex flex-col gap-1">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
                                    Author name
                                </span>
                                <input
                                    type="text"
                                    value={draft.authorName}
                                    onChange={(event) =>
                                        setDraft({ ...draft, authorName: event.target.value })
                                    }
                                    className="bg-void border border-border-glass rounded-lg px-3 py-2 font-mono text-sm text-text focus:border-primary outline-none"
                                />
                            </label>
                            <label className="flex flex-col gap-1">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
                                    Author role (optional)
                                </span>
                                <input
                                    type="text"
                                    value={draft.authorRole}
                                    onChange={(event) =>
                                        setDraft({ ...draft, authorRole: event.target.value })
                                    }
                                    className="bg-void border border-border-glass rounded-lg px-3 py-2 font-mono text-sm text-text focus:border-primary outline-none"
                                />
                            </label>
                            <label className="flex flex-col gap-1 md:col-span-2">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
                                    Testimonial
                                </span>
                                <textarea
                                    value={draft.body}
                                    onChange={(event) =>
                                        setDraft({ ...draft, body: event.target.value })
                                    }
                                    rows={4}
                                    className="bg-void border border-border-glass rounded-lg px-3 py-2 font-mono text-sm text-text focus:border-primary outline-none resize-y"
                                />
                            </label>
                        </div>

                        {formError && (
                            <p className="text-error font-mono text-xs mt-3">{formError}</p>
                        )}

                        <div className="flex gap-3 mt-4">
                            <button
                                type="button"
                                title="Save Testimonial"
                                onClick={() => void handleSave()}
                                disabled={isSaving}
                                className="flex items-center gap-2 bg-primary hover:bg-cyan-400 text-void px-5 py-2 rounded-lg font-mono font-bold text-sm tracking-wide transition-all transform active:scale-95 hover:cursor-pointer disabled:opacity-50"
                            >
                                <FontAwesomeIcon icon={faSave} className="text-sm" />
                                <span>SAVE</span>
                            </button>
                            <button
                                type="button"
                                title="Cancel"
                                onClick={closeForm}
                                className="px-5 py-2 rounded-lg border border-border-glass text-text-muted font-mono font-bold text-sm tracking-wide hover:text-white transition-all hover:cursor-pointer"
                            >
                                CANCEL
                            </button>
                        </div>
                    </div>
                )}

                {isLoading ? (
                    <p className="text-text-muted font-mono text-sm">Loading testimonials...</p>
                ) : loadError ? (
                    <p className="text-center font-mono text-sm text-error pb-12">
                        Failed to load testimonials. Please try again later.
                    </p>
                ) : testimonials.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-text-muted font-mono text-sm">No testimonials yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
                        {testimonials.map((testimonial) => (
                            <div
                                key={testimonial.id}
                                className="glass-panel rounded-xl p-5 flex flex-col gap-3 hover:border-primary/50 transition-all duration-500 relative"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="font-display font-bold text-white truncate">
                                            {testimonial.author_name}
                                        </h3>
                                        {testimonial.author_role && (
                                            <p className="font-mono text-xs text-text-muted truncate">
                                                {testimonial.author_role}
                                            </p>
                                        )}
                                    </div>
                                    <div
                                        className={`shrink-0 px-2 py-1 bg-void/90 backdrop-blur rounded border flex items-center gap-2 ${testimonial.published
                                            ? "border-success/30"
                                            : "border-amber-500/30"
                                            }`}
                                    >
                                        <span
                                            className={`relative flex h-2 w-2 ${testimonial.published ? "bg-success" : "bg-amber-500"
                                                } rounded-full`}
                                        ></span>
                                        <span
                                            className="text-[10px] font-mono font-bold tracking-wider uppercase"
                                            style={{
                                                color: testimonial.published ? "#10b981" : "#f59e0b",
                                            }}
                                        >
                                            {testimonial.published ? "PUBLISHED" : "DRAFT"}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-sm font-mono text-text-muted flex-1">
                                    &ldquo;{testimonial.body}&rdquo;
                                </p>

                                <div className="flex items-center gap-2 mt-auto">
                                    <button
                                        type="button"
                                        title={
                                            testimonial.published
                                                ? "Unpublish Testimonial"
                                                : "Publish Testimonial"
                                        }
                                        onClick={() => void handleTogglePublished(testimonial)}
                                        className={`flex-1 px-3 py-2 rounded-lg border font-mono font-bold text-xs tracking-wide transition-all hover:cursor-pointer ${testimonial.published
                                            ? "border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                                            : "border-success/50 text-success hover:bg-success/10"
                                            }`}
                                    >
                                        {testimonial.published ? "UNPUBLISH" : "PUBLISH"}
                                    </button>
                                    <button
                                        type="button"
                                        title="Edit Testimonial"
                                        onClick={() => openEditForm(testimonial)}
                                        className="w-9 h-9 rounded-lg bg-void/80 border border-primary/50 text-primary flex items-center justify-center hover:bg-primary hover:text-void transition-all hover:cursor-pointer"
                                    >
                                        <FontAwesomeIcon icon={faEdit} className="text-sm" />
                                    </button>
                                    <button
                                        type="button"
                                        title="Delete Testimonial"
                                        onClick={() => void handleDelete(testimonial)}
                                        className="w-9 h-9 rounded-lg bg-void/80 border border-red-400/50 text-red-400 flex items-center justify-center hover:bg-red-400 hover:text-void transition-all hover:cursor-pointer"
                                    >
                                        <FontAwesomeIcon icon={faTrash} className="text-sm" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
