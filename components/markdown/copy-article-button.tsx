"use client";

import { toast } from "sonner";
import { CopyButton } from "@/components/brijr/copy-button";
import styles from "./copy-article-button.module.css";

class ArticleContentError extends Error {}

function readArticle() {
  const article = document.querySelector("article");
  if (!article) throw new ArticleContentError("Article not found");

  const text = article.innerText || article.textContent || "";
  if (!text.trim()) throw new ArticleContentError("No content to copy");
  return text;
}

export function CopyArticleButton() {
  return (
    <CopyButton
      className={styles.copy}
      variant="outline"
      size="icon-lg"
      label="Copy article text"
      value={readArticle}
      copiedLabel="Article copied to clipboard"
      failedLabel="Failed to copy article"
      onFeedback={(status, message, error) => {
        const notify = status === "copied" ? toast.success : toast.error;
        notify(error instanceof ArticleContentError ? error.message : message, {
          id: "article-copy",
        });
      }}
    />
  );
}
