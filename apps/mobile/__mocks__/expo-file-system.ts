let mockFileContents = new Map<string, string>();

export class Directory {
  uri: string;

  constructor(...paths: string[]) {
    this.uri = paths.join("/");
  }
}

export class File {
  uri: string;

  constructor(...paths: (string | File | Directory)[]) {
    this.uri = paths
      .map((p) => {
        if (typeof p === "string") return p;
        return p.uri;
      })
      .join("/");
  }

  get exists(): boolean {
    return mockFileContents.has(this.uri);
  }

  async text(): Promise<string> {
    let content = mockFileContents.get(this.uri);
    if (content === undefined) {
      throw new Error("File does not exist");
    }
    return content;
  }

  write(content: string, _options: object): void {
    mockFileContents.set(this.uri, content);
  }

  delete(): void {
    mockFileContents.delete(this.uri);
  }
}

let documentDir = new Directory("file:///mock-document-directory");
let cacheDir = new Directory("file:///mock-cache-directory");

export let Paths = {
  document: documentDir,
  cache: cacheDir,
};

export function __resetMockFileSystem(): void {
  mockFileContents.clear();
}

export function __setMockFileContent(uri: string, content: string): void {
  mockFileContents.set(uri, content);
}
