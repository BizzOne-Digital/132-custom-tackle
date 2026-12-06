import mongoose, { Schema, Model } from "mongoose";
export function model<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}
export { Schema };
