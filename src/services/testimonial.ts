import axios from "axios";

// Espejo de TestimonialResponse del backend (api/app/db/schemas/testimonial_dto.py).
// Mismo patrón de publicación que projects/posts: nace en borrador y solo
// aparece en el feed público cuando un admin lo publica.
export type Testimonial = {
    id: number;
    author_name: string;
    author_role: string | null;
    body: string;
    published: boolean;
};

export default function testimonialService() {
    const getAllTestimonials = async (): Promise<Testimonial[]> => {
        const response = await axios.get<Testimonial[]>('/api/admin/testimonials');
        return response.data;
    }

    // Feed público (sin auth): solo testimonios publicados.
    const getPublishedTestimonials = async (): Promise<Testimonial[]> => {
        const response = await axios.get<Testimonial[]>('/api/admin/testimonials/published');
        return response.data;
    }

    const createTestimonial = async (testimonial: Partial<Testimonial>): Promise<Testimonial> => {
        const response = await axios.post<Testimonial>('/api/admin/testimonials', testimonial);
        return response.data;
    }

    const updateTestimonial = async (id: number, testimonial: Partial<Testimonial>): Promise<Testimonial> => {
        const response = await axios.put<Testimonial>(`/api/admin/testimonials/${id}`, testimonial);
        return response.data;
    }

    const deleteTestimonial = async (id: number): Promise<void> => {
        await axios.delete(`/api/admin/testimonials/${id}`);
    }

    return {
        getAllTestimonials,
        getPublishedTestimonials,
        createTestimonial,
        updateTestimonial,
        deleteTestimonial,
    }
}
