import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  query,
  QueryFieldFilterConstraint,
  setDoc,
} from "firebase/firestore";
let db: Firestore;

export interface IDocument {
  id: string;
}

export class FirebaseModel {
  constructor(...args: any[]) {}

  protected static get collection(): string {
    const collectionName =
      this.name[0].toLowerCase() + this.name.slice(1) + "s";
    return collectionName;
  }

  static async test() {
    await setDoc(doc(db, "testCollection", "testDoc"), {
      message: "Hello, Firestore!",
      timestamp: Date.now(),
    });
  }

  static async findAll<T extends IDocument>(
    this: { new (...args: any[]): T } & typeof FirebaseModel,
    filter?: QueryFieldFilterConstraint,
  ): Promise<T[]> {
    try {
      const docs = filter
        ? await getDocs(query(collection(db, this.collection), filter))
        : await getDocs(query(collection(db, this.collection)));
      return docs.docs.map(
        (doc) => Object.assign(Object.create(this.prototype), doc.data()) as T,
      );
    } catch (error) {
      throw new Error("Failed to fetch documents: " + error);
    }
  }
  static async findById<T extends IDocument>(
    this: { new (...args: any[]): T } & typeof FirebaseModel,
    id: string,
  ): Promise<T | null> {
    try {
      const ref = doc(db, this.collection, id);
      const d = await getDoc(ref);
      return d.exists()
        ? (Object.assign(Object.create(this.prototype), d.data()) as T)
        : null;
    } catch (error) {
      throw new Error("Failed to fetch document: " + error);
    }
  }
  static async create<T extends IDocument>(
    this: { new (...args: any[]): T } & typeof FirebaseModel,
    data: T,
  ): Promise<T> {
    console.log("Creating document: " + JSON.stringify(data));
    try {
      const ref = doc(collection(db, this.collection), data.id);
      console.log("Document reference: " + ref.path);
      await setDoc(ref, JSON.parse(JSON.stringify(data)));
      console.log("Document created with ID: " + data.id);
      return data;
    } catch (error) {
      throw new Error("Failed to create document: " + error);
    }
  }
  static async update<T extends IDocument>(
    this: { new (...args: any[]): T } & typeof FirebaseModel,
    id: string,
    data: Partial<T>,
  ): Promise<T> {
    try {
      const ref = doc(db, this.collection, id);
      await setDoc(ref, data, { merge: true });
      const updatedDoc = await getDoc(ref);
      return Object.assign(
        Object.create(this.prototype),
        updatedDoc.data(),
      ) as T;
    } catch (error) {
      throw new Error("Failed to update document: " + error);
    }
  }
  static async delete(id: string): Promise<void> {
    try {
      const ref = doc(db, this.collection, id);
      await deleteDoc(ref);
    } catch (error) {
      throw new Error("Failed to delete document: " + error);
    }
  }
}
