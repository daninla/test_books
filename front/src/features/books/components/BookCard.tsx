import Link from "next/link";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Typography,
} from "@mui/material";
import { resolveBookPhotoUrl } from "../api";
import type { Book } from "../types";

type BookCardProps = {
  book: Book;
};

export default function BookCard({ book }: BookCardProps) {
  const photoUrl = resolveBookPhotoUrl(book.photoUrl);

  return (
    <Card variant="outlined" sx={{ height: "100%", borderRadius: 3 }}>
      <CardActionArea
        component={Link}
        href={`/books/${book.id}`}
        sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
        aria-label={`Переглянути книгу «${book.name}»`}
      >
        {photoUrl ? (
          <CardMedia
            component="img"
            image={photoUrl}
            alt={`Обкладинка книги «${book.name}»`}
            sx={{ aspectRatio: "3 / 4", objectFit: "cover", bgcolor: "action.hover" }}
          />
        ) : (
          <Box
            component="img"
            src="/covers/default-book.svg"
            alt={`Обкладинка книги «${book.name}»`}
            sx={{ aspectRatio: "3 / 4", width: "100%", objectFit: "cover", bgcolor: "action.hover" }}
          />
        )}
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography component="h2" variant="h6" fontWeight={600} gutterBottom>
            {book.name}
          </Typography>
          <Typography color="text.secondary">{book.author}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            Власник: {book.owner.name}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
