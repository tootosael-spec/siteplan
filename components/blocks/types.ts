export type BlockType = "hero" | "categories" | "products" | "discount" | "reviews" | "whyUs";
export type StoreBlock = {
  id: string;
  type: BlockType;
  title: string;
  text: string;
  image: string;
  buttonText: string;
};
export type BlockViewProps = { block: StoreBlock; accent?: string; dark?: boolean };
