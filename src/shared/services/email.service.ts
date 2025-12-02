import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    this.transporter = nodemailer.createTransport({ // CORREGIDO: createTransport sin 'e'
      host: this.configService.get('EMAIL_HOST'),
      port: this.configService.get('EMAIL_PORT'),
      secure: false,
      auth: {
        user: this.configService.get('EMAIL_USER'),
        pass: this.configService.get('EMAIL_PASS'),
      },
    });
  }

   async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: this.configService.get('EMAIL_FROM') || 'noreply@ecommerce.com',
        to,
        subject,
        html,
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent to ${to}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  async sendSaleConfirmation(customerEmail: string, saleData: any): Promise<boolean> {
    const subject = `Confirmación de Venta - ${saleData.saleNumber}`;
    
    const itemsHtml = saleData.items.map((item: any) => `
      <tr>
        <td>${item.product.name}</td>
        <td>${item.quantity}</td>
        <td>$${item.unitPrice.toFixed(2)}</td>
        <td>$${item.subtotal.toFixed(2)}</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f2f2f2; }
          .total { font-weight: bold; font-size: 1.1em; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Confirmación de Venta</h1>
          <p>Gracias por su compra en nuestra tienda</p>
        </div>
        <div class="content">
          <p><strong>Número de Venta:</strong> ${saleData.saleNumber}</p>
          <p><strong>Fecha:</strong> ${new Date(saleData.saleDate).toLocaleDateString()}</p>
          
          <h3>Detalles de la Venta:</h3>
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio Unitario</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              <tr class="total">
                <td colspan="3" style="text-align: right;">Total:</td>
                <td>$${saleData.finalAmount.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
          
          <p>Si tiene alguna pregunta sobre su pedido, no dude en contactarnos.</p>
          <p>¡Gracias por elegirnos!</p>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(customerEmail, subject, html);
  }

  async sendLowStockAlert(product: any, currentStock: number): Promise<boolean> {
    const subject = `Alerta: Stock Bajo - ${product.name}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; }
          .alert { background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; margin: 20px 0; }
          .warning { color: #856404; }
        </style>
      </head>
      <body>
        <div class="alert">
          <h2 class="warning">⚠ Alerta de Stock Bajo</h2>
          <p><strong>Producto:</strong> ${product.name}</p>
          <p><strong>Stock Actual:</strong> ${currentStock} unidades</p>
          <p><strong>Stock Mínimo Recomendado:</strong> 10 unidades</p>
          <p>Por favor, considere realizar un pedido de reposición.</p>
        </div>
      </body>
      </html>
    `;

    const adminEmail = this.configService.get('ADMIN_EMAIL') || 'admin@ecommerce.com';
    return this.sendEmail(adminEmail, subject, html);
  }

  async sendMonthlyReport(recipient: string, reportData: any): Promise<boolean> {
    const subject = `Reporte Mensual - ${reportData.month}/${reportData.year}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; }
          .metric { background: #f8f9fa; padding: 15px; margin: 10px 0; border-radius: 5px; }
          .metric-value { font-size: 1.5em; font-weight: bold; color: #007bff; }
        </style>
      </head>
      <body>
        <h1>Reporte Mensual de Ventas</h1>
        <p>Período: ${reportData.month}/${reportData.year}</p>
        
        <div class="metric">
          <h3>Ventas Totales</h3>
          <p class="metric-value">${reportData.totalSales}</p>
        </div>
        
        <div class="metric">
          <h3>Ingresos Totales</h3>
          <p class="metric-value">$${reportData.totalRevenue.toFixed(2)}</p>
        </div>
        
        <div class="metric">
          <h3>Productos Vendidos</h3>
          <p class="metric-value">${reportData.totalItems}</p>
        </div>
        
        <div class="metric">
          <h3>Venta Promedio</h3>
          <p class="metric-value">$${reportData.averageSale.toFixed(2)}</p>
        </div>
        
        <h3>Top 5 Productos</h3>
        <ul>
          ${reportData.topProducts.map((product: any) => `
            <li>${product.name} - ${product.quantity} unidades - $${product.revenue.toFixed(2)}</li>
          `).join('')}
        </ul>
      </body>
      </html>
    `;

    return this.sendEmail(recipient, subject, html);
  }
}
