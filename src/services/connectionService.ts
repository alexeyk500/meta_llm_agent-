import fs from 'fs/promises';
import path from 'path';

type ConnectionType = {
  connectionName: string;
  infoSystemName: string;
  infoSystemUrl: string;
};

export class ConnectionService {
  private filePath: string;

  constructor() {
    this.filePath = path.resolve(process.cwd(), 'data/connections.json');
  }

  private async loadConnections(): Promise<ConnectionType[]> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(data) as ConnectionType[];
    } catch {
      return [];
    }
  }

  private async saveConnections(connection: ConnectionType[]): Promise<void> {
    await fs.writeFile(
      this.filePath,
      JSON.stringify(connection, null, 2),
      'utf-8',
    );
  }

  async addConnection(connection: ConnectionType): Promise<string> {
    const regex = /[А-Яа-яЁё]/;
    if (regex.test(connection.connectionName)) {
      return `В имени подлючения "${connection.connectionName}" есть русские буквы, придумайте другое имя`;
    }

    const connections = await this.loadConnections();
    connections.push(connection);
    await this.saveConnections(connections);
    return `Подключение "${connection}" успешно создано.`;
  }

  async removeConnection(connectionName: string): Promise<string> {
    const connections = await this.loadConnections();

    const exists = connections.some(
      (conn) => conn.connectionName === connectionName,
    );

    if (!exists) {
      return `Подключение с именем "${connectionName}" не существует`;
    }

    const filtered = connections.filter(
      (conn) => conn.connectionName !== connectionName,
    );

    await this.saveConnections(filtered);

    return `Подключение с именем "${connectionName}" удалено`;
  }

  async getSortedConnectionsByConnectionName(): Promise<ConnectionType[]> {
    const connections = await this.loadConnections();

    return connections.sort((a, b) =>
      a.connectionName.localeCompare(b.connectionName, 'ru', {
        sensitivity: 'base',
      }),
    );
  }

  async getConnections(): Promise<ConnectionType[]> {
    return this.loadConnections();
  }

  // async countUsersOlderThan(age: number): Promise<number> {
  //   const users = await this.loadUsers();
  //   const currentYear = new Date().getFullYear();
  //   return users.filter((user) => currentYear - user.birthYear > age).length;
  // }
}
