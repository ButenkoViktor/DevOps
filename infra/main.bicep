@description('Region')
param location string = resourceGroup().location

@description('Nazwa App Service')
param webAppName string = 'devops-viktor64325'

@description('Nazwa planu')
param planName string = 'plan-devops-viktor64325'

@description('SKU planu')
param skuName string = 'B1'

resource plan 'Microsoft.Web/serverfarms@2022-09-01' = {
  name: planName
  location: location
  sku: {
    name: skuName
    capacity: 1
  }
  kind: 'linux'
  properties: {
    reserved: true
  }
}

resource web 'Microsoft.Web/sites@2022-09-01' = {
  name: webAppName
  location: location
  kind: 'app,linux'
  properties: {
    serverFarmId: plan.id
    siteConfig: {
      linuxFxVersion: 'DOTNETCORE|10.0'
      alwaysOn: true
      appCommandLine: 'dotnet ProductApi.dll'
    }
    httpsOnly: true
  }
}

output webAppUrl string = 'https://${web.properties.defaultHostName}'
output webAppName string = web.name