import { Container, Paper, Typography } from "@mui/material";

export default function HomePage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 10 }}>
      <Paper elevation={2} sx={{ p: 5, textAlign: "center" }}>
        <Typography component="h1" variant="h3" gutterBottom>
          Обмін книжками
        </Typography>
        <Typography color="text.secondary">
          Сервіс обміну книгами. Застосунок готовий до розробки.
        </Typography>
      </Paper>
    </Container>
  );
}
