@description('Region')
param location string = 'swedencentral'

@description('Nazwa Web App')
param webAppName string = 'devops-viktor64325'

param appServicePlanName string = 'asp-devops-viktor64325'

resource plan 'Microsoft.Web/serverfarms@2023-01-01' = {
  name: appServicePlanName
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  kind: 'linux'
  properties: {
    reserved: true
  }
}

resource app 'Microsoft.Web/sites@2023-01-01' = {
  name: webAppName
  location: location
  kind: 'app,linux'
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'DOTNETCORE|10.0'
      alwaysOn: true
    }
  }
}

output webAppUrl string = 'https://${app.properties.defaultHostName}'
output resourceGroup string = resourceGroup().name