import { Request } from "express";
import { Document, Types } from "mongoose";
import { IUserDocument, IUserMethods } from "../models/User.model";

export type IUser = IUserDocument & IUserMethods;

export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface IIdea extends Document {
  title: string;
  description: string;
  category: Types.ObjectId;
  author: Types.ObjectId;
  tags: string[];
  votes: Types.ObjectId[];
  voteCount: number;
  commentCount: number;
  status: "active" | "archived";
  trendingScore: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment extends Document {
  content: string;
  author: Types.ObjectId;
  idea: Types.ObjectId;
  parentComment: Types.ObjectId | null;
}

export interface AuthRequest extends Request {
  user?: IUser;
}
