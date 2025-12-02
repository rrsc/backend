import { Injectable } from '@nestjs/common';
import PdfMake from 'pdfmake';
import { TDocumentDefinitions, StyleDictionary, Alignment, Content } from 'pdfmake/interfaces';

@Injectable()
export class PdfReportService {
  private fonts = {
    Helvetica: {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    }
  };

  private printer = new PdfMake(this.fonts);

  async generateSalesReport(salesData: any): Promise<{ base64: string; buffer: Buffer }> {
    const styles: StyleDictionary = {
      header: {
        fontSize: 18,
        bold: true,
        alignment: 'center' as Alignment,
        margin: [0, 0, 0, 10]
      },
      subheader: {
        fontSize: 14,
        alignment: 'center' as Alignment,
        margin: [0, 0, 0, 20]
      },
      sectionHeader: {
        fontSize: 12,
        bold: true,
        margin: [0, 10, 0, 5]
      },
      saleHeader: {
        fontSize: 10,
        bold: true,
        margin: [0, 5, 0, 3]
      },
      tableHeader: {
        bold: true,
        fontSize: 10,
        color: 'black'
      },
      tableCell: {
        fontSize: 9
      },
      tableFooter: {
        bold: true,
        fontSize: 10,
        color: 'black'
      },
      lowStock: {
        fontSize: 9,
        color: 'red',
        bold: true
      }
    };

    const content: Content[] = [
      // Header
      {
        text: 'REPORTE DE VENTAS',
        style: 'header'
      },
      {
        text: `Período: ${salesData.period.startDate} - ${salesData.period.endDate}`,
        style: 'subheader'
      },
      '\n',

      // Resumen
      {
        text: 'RESUMEN GENERAL',
        style: 'sectionHeader'
      },
      {
        table: {
          widths: ['*', '*', '*', '*'],
          body: [
            [
              { text: 'Total Ventas', style: 'tableHeader' },
              { text: 'Ingreso Total', style: 'tableHeader' },
              { text: 'Total Items', style: 'tableHeader' },
              { text: 'Venta Promedio', style: 'tableHeader' }
            ],
            [
              { text: salesData.summary.totalSales.toString(), style: 'tableCell' },
              { text: `$${salesData.summary.totalRevenue.toFixed(2)}`, style: 'tableCell' },
              { text: salesData.summary.totalItems.toString(), style: 'tableCell' },
              { text: `$${salesData.summary.averageSale.toFixed(2)}`, style: 'tableCell' }
            ]
          ]
        },
        layout: 'lightHorizontalLines'
      },
      '\n\n',

      // Productos más vendidos
      {
        text: 'TOP 10 PRODUCTOS MÁS VENDIDOS',
        style: 'sectionHeader'
      },
      {
        table: {
          widths: ['*', 80, 80, 80],
          body: [
            [
              { text: 'Producto', style: 'tableHeader' },
              { text: 'Cantidad', style: 'tableHeader' },
              { text: 'Ingreso', style: 'tableHeader' },
              { text: 'Tipo', style: 'tableHeader' }
            ],
            ...salesData.topProducts.map((product: any) => [
              { text: product.product.name, style: 'tableCell' },
              { text: product.quantity.toString(), style: 'tableCell' },
              { text: `$${product.revenue.toFixed(2)}`, style: 'tableCell' },
              { text: product.product.type?.name || 'N/A', style: 'tableCell' }
            ])
          ]
        },
        layout: 'lightHorizontalLines'
      }
    ];

    // Agregar detalle de ventas solo si hay ventas
    if (salesData.sales && salesData.sales.length > 0) {
      content.push(
        '\n\n',
        {
          text: 'DETALLE DE VENTAS',
          style: 'sectionHeader'
        } as Content
      );

      salesData.sales.forEach((sale: any, index: number) => {
        content.push(
          {
            text: `Venta #${sale.saleNumber} - ${new Date(sale.saleDate).toLocaleDateString()}`,
            style: 'saleHeader'
          } as Content,
          {
            table: {
              widths: ['*', 60, 80, 80],
              body: [
                [
                  { text: 'Producto', style: 'tableHeader' },
                  { text: 'Cantidad', style: 'tableHeader' },
                  { text: 'Precio Unit.', style: 'tableHeader' },
                  { text: 'Subtotal', style: 'tableHeader' }
                ],
                ...sale.items.map((item: any) => [
                  { text: item.product.name, style: 'tableCell' },
                  { text: item.quantity.toString(), style: 'tableCell' },
                  { text: `$${item.unitPrice.toFixed(2)}`, style: 'tableCell' },
                  { text: `$${item.subtotal.toFixed(2)}`, style: 'tableCell' }
                ]),
                [
                  { text: 'TOTAL', style: 'tableFooter', colSpan: 3 },
                  {},
                  {},
                  { text: `$${sale.finalAmount.toFixed(2)}`, style: 'tableFooter' }
                ]
              ]
            },
            layout: 'lightHorizontalLines'
          } as Content
        );

        if (index < salesData.sales.length - 1) {
          content.push('\n');
        }
      });
    }

    const docDefinition: TDocumentDefinitions = {
      content,
      styles,
      defaultStyle: {
        font: 'Helvetica'
      }
    };

    return this.generatePdf(docDefinition);
  }

  async generateInventoryReport(products: any[]): Promise<{ base64: string; buffer: Buffer }> {
    const styles: StyleDictionary = {
      header: {
        fontSize: 18,
        bold: true,
        alignment: 'center' as Alignment,
        margin: [0, 0, 0, 10]
      },
      subheader: {
        fontSize: 14,
        alignment: 'center' as Alignment,
        margin: [0, 0, 0, 20]
      },
      tableHeader: {
        bold: true,
        fontSize: 10,
        color: 'black'
      },
      tableCell: {
        fontSize: 9
      },
      lowStock: {
        fontSize: 9,
        color: 'red',
        bold: true
      }
    };

    const content: Content[] = [
      {
        text: 'REPORTE DE INVENTARIO',
        style: 'header'
      },
      {
        text: `Generado el: ${new Date().toLocaleDateString()}`,
        style: 'subheader'
      },
      '\n'
    ];

    if (products && products.length > 0) {
      const tableContent: Content = {
        table: {
          widths: ['*', 'auto', 'auto', 'auto', '*'],
          body: [
            [
              { text: 'Producto', style: 'tableHeader' },
              { text: 'Stock', style: 'tableHeader' },
              { text: 'Precio', style: 'tableHeader' },
              { text: 'Valor Total', style: 'tableHeader' },
              { text: 'Tipo', style: 'tableHeader' }
            ],
            ...products.map((product: any) => [
              { text: product.name, style: 'tableCell' },
              { 
                text: product.stock.toString(), 
                style: product.stock < 10 ? 'lowStock' : 'tableCell' 
              },
              { text: `$${product.price.toFixed(2)}`, style: 'tableCell' },
              { text: `$${(product.stock * product.price).toFixed(2)}`, style: 'tableCell' },
              { text: product.type?.name || 'N/A', style: 'tableCell' }
            ])
          ]
        },
        layout: 'lightHorizontalLines'
      };
      content.push(tableContent);
    } else {
      content.push({
        text: 'No hay productos en el inventario',
        style: 'subheader'
      } as Content);
    }

    const docDefinition: TDocumentDefinitions = {
      content,
      styles,
      defaultStyle: {
        font: 'Helvetica'
      }
    };

    return this.generatePdf(docDefinition);
  }

  async generateProductReport(product: any, inventoryHistory: any): Promise<{ base64: string; buffer: Buffer }> {
    const styles: StyleDictionary = {
      header: {
        fontSize: 18,
        bold: true,
        alignment: 'center' as Alignment,
        margin: [0, 0, 0, 10]
      },
      subheader: {
        fontSize: 14,
        alignment: 'center' as Alignment,
        margin: [0, 0, 0, 20]
      },
      sectionHeader: {
        fontSize: 12,
        bold: true,
        margin: [0, 10, 0, 5]
      },
      tableHeader: {
        bold: true,
        fontSize: 10,
        color: 'black'
      },
      tableCell: {
        fontSize: 9
      }
    };

    const content: Content[] = [
      {
        text: 'REPORTE DE PRODUCTO',
        style: 'header'
      },
      {
        text: `Producto: ${product.name}`,
        style: 'subheader'
      },
      '\n',

      // Información del producto
      {
        text: 'INFORMACIÓN DEL PRODUCTO',
        style: 'sectionHeader'
      },
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              { text: 'Nombre', style: 'tableHeader' },
              { text: product.name, style: 'tableCell' }
            ],
            [
              { text: 'Descripción', style: 'tableHeader' },
              { text: product.description, style: 'tableCell' }
            ],
            [
              { text: 'Precio', style: 'tableHeader' },
              { text: `$${product.price.toFixed(2)}`, style: 'tableCell' }
            ],
            [
              { text: 'Stock Actual', style: 'tableHeader' },
              { text: product.stock.toString(), style: 'tableCell' }
            ],
            [
              { text: 'Tipo', style: 'tableHeader' },
              { text: product.type?.name || 'N/A', style: 'tableCell' }
            ]
          ]
        },
        layout: 'lightHorizontalLines'
      } as Content
    ];

    // Agregar detalles específicos si existen
    if (product.details) {
      content.push('\n', {
        text: 'DETALLES ESPECÍFICOS',
        style: 'sectionHeader'
      } as Content);

      const detailsBody: any[] = [];
      Object.entries(product.details).forEach(([key, value]) => {
        if (key !== 'id' && key !== 'productId' && key !== 'createdAt' && key !== 'updatedAt') {
          detailsBody.push([
            { text: this.formatKey(key), style: 'tableHeader' },
            { text: String(value), style: 'tableCell' }
          ]);
        }
      });

      const detailsTable: Content = {
        table: {
          widths: ['*', '*'],
          body: detailsBody
        },
        layout: 'lightHorizontalLines'
      };
      content.push(detailsTable);
    }

    // Agregar historial de inventario si existe
    if (inventoryHistory && inventoryHistory.data && inventoryHistory.data.length > 0) {
      content.push('\n', {
        text: 'HISTORIAL DE INVENTARIO (Últimos 10 movimientos)',
        style: 'sectionHeader'
      } as Content);

      const historyData = inventoryHistory.data.slice(0, 10);
      const historyBody: any[] = [
        [
          { text: 'Fecha', style: 'tableHeader' },
          { text: 'Motivo', style: 'tableHeader' },
          { text: 'Tipo', style: 'tableHeader' },
          { text: 'Cantidad', style: 'tableHeader' },
          { text: 'Stock Final', style: 'tableHeader' }
        ]
      ];

      historyData.forEach((movement: any) => {
        historyBody.push([
          { text: new Date(movement.movementDate).toLocaleDateString(), style: 'tableCell' },
          { text: movement.reason, style: 'tableCell' },
          { text: movement.movementType, style: 'tableCell' },
          { text: movement.quantity.toString(), style: 'tableCell' },
          { text: movement.newStock.toString(), style: 'tableCell' }
        ]);
      });

      const historyTable: Content = {
        table: {
          widths: ['auto', '*', 'auto', 'auto', 'auto'],
          body: historyBody
        },
        layout: 'lightHorizontalLines'
      };
      content.push(historyTable);
    }

    const docDefinition: TDocumentDefinitions = {
      content,
      styles,
      defaultStyle: {
        font: 'Helvetica'
      }
    };

    return this.generatePdf(docDefinition);
  }

  private async generatePdf(docDefinition: TDocumentDefinitions): Promise<{ base64: string; buffer: Buffer }> {
    return new Promise((resolve, reject) => {
      try {
        const pdfDoc = this.printer.createPdfKitDocument(docDefinition);
        
        const chunks: Buffer[] = [];
        pdfDoc.on('data', (chunk) => chunks.push(chunk));
        pdfDoc.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const base64 = buffer.toString('base64');
          resolve({ base64, buffer });
        });
        
        pdfDoc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  private formatKey(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }
}
