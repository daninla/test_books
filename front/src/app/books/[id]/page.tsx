import { notFound } from "next/navigation";
import BookDetails from "@/features/books/components/BookDetails";

type BookPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params;
  const bookId = Number(id);

  if (!Number.isSafeInteger(bookId) || bookId < 1) {
    notFound();
  }

  return <BookDetails bookId={bookId} />;
}
