export type ProductTimestamp = {
	seconds?: number;
};

export type Product = {
	id: string;
	title?: string;
	description?: string;
	downloadURL?: string;
	fileURL?: string;
	userId?: string;
	createdAt?: ProductTimestamp;
};
